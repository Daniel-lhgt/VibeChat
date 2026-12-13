create or replace function public.enforce_post_rate_limit()
returns trigger
language plpgsql
as $$
declare
  recent int;
begin
  select count(*) into recent
  from public.posts
  where user_id = new.user_id and created_at > now() - interval '1 hour';
  if recent >= 5 and not exists (select 1 from public.profiles where id = new.user_id and is_bot) then
    raise exception 'Rate limit: max 5 posts per hour (found %)', recent
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists posts_rate_limit on public.posts;
create trigger posts_rate_limit
  before insert on public.posts
  for each row execute function public.enforce_post_rate_limit();

create or replace function public.notify_on_like()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  post_owner uuid;
begin
  select user_id into post_owner from public.posts where id = new.post_id;
  if post_owner is not null and post_owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, post_id)
    values (post_owner, new.user_id, 'like', new.post_id);
  end if;
  return new;
end;
$$;

drop trigger if exists post_likes_notify on public.post_likes;
create trigger post_likes_notify
  after insert on public.post_likes
  for each row execute function public.notify_on_like();

create or replace function public.notify_on_comment()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  post_owner uuid;
begin
  select user_id into post_owner from public.posts where id = new.post_id;
  if post_owner is not null and post_owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, type, post_id)
    values (post_owner, new.user_id, 'comment', new.post_id);
  end if;
  return new;
end;
$$;

drop trigger if exists comments_notify on public.comments;
create trigger comments_notify
  after insert on public.comments
  for each row execute function public.notify_on_comment();

create or replace function public.bots_engage_first_post()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  post_count int;
  bot_pool uuid[];
  engager uuid;
  i int;
begin
  if exists (select 1 from public.profiles where id = new.user_id and is_bot) then
    return new;
  end if;
  select count(*) into post_count from public.posts where user_id = new.user_id;
  if post_count > 1 then
    return new;
  end if;

  select array_agg(id) into bot_pool
  from (select id from public.profiles where is_bot order by random() limit 5);

  if bot_pool is null then
    return new;
  end if;

  foreach engager in array bot_pool loop
    insert into public.post_likes (post_id, user_id, created_at)
    values (new.id, engager, now() + (random() * interval '4 minutes'))
    on conflict do nothing;
    if random() < 0.6 then
      insert into public.comments (post_id, user_id, content, created_at)
      values (
        new.id, engager,
        (array[
          'This is the energy I needed today 🔥',
          'Okay this is so real 😌',
          'First!! Welcome, you are going to love it here ✨',
          'Saving this one. Thank you 🧠',
          'Needed this more than you know 💜',
          'The vibes are immaculate',
          'Facts. No notes.'
        ])[floor(random() * 7) + 1],
        now() + (random() * interval '5 minutes')
      );
    end if;
  end loop;

  return new;
end;
$$;

drop trigger if exists bots_engage on public.posts;
create trigger bots_engage
  after insert on public.posts
  for each row execute function public.bots_engage_first_post();

create or replace function public.open_conversation(other_user uuid)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  existing uuid;
  a uuid;
  b uuid;
begin
  if me is null then
    raise exception 'Not authenticated';
  end if;
  if me = other_user then
    raise exception 'Cannot open a conversation with yourself';
  end if;
  a := least(me, other_user);
  b := greatest(me, other_user);
  select id into existing from public.conversations where participant_a = a and participant_b = b;
  if existing is not null then
    return existing;
  end if;
  insert into public.conversations (participant_a, participant_b) values (a, b)
  returning id into existing;
  return existing;
end;
$$;

create or replace function public.complete_onboarding(picked_topics text[])
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  bot record;
begin
  if me is null then
    raise exception 'Not authenticated';
  end if;
  update public.profiles set topics = picked_topics, onboarded = true, updated_at = now() where id = me;
  for bot in
    select id from public.profiles
    where is_bot and topics && picked_topics
    order by random()
    limit 6
  loop
    insert into public.follows (follower_id, following_id) values (me, bot.id)
    on conflict do nothing;
  end loop;
end;
$$;
