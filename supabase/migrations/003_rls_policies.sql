alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;
alter table public.follows enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.stories enable row level security;
alter table public.notifications enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;

create policy "Profiles are public" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

create policy "Posts are public" on public.posts for select using (true);
create policy "Users create own posts" on public.posts for insert to authenticated with check (auth.uid() = user_id);
create policy "Users delete own posts" on public.posts for delete using (auth.uid() = user_id);

create policy "Likes are public" on public.post_likes for select using (true);
create policy "Users manage own likes" on public.post_likes for insert to authenticated with check (auth.uid() = user_id);
create policy "Users remove own likes" on public.post_likes for delete using (auth.uid() = user_id);

create policy "Comments are public" on public.comments for select using (true);
create policy "Users create own comments" on public.comments for insert to authenticated with check (auth.uid() = user_id);
create policy "Users delete own comments" on public.comments for delete using (auth.uid() = user_id);

create policy "Follows are public" on public.follows for select using (true);
create policy "Users manage own follows" on public.follows for insert to authenticated with check (auth.uid() = follower_id);
create policy "Users remove own follows" on public.follows for delete using (auth.uid() = follower_id);

create policy "Participants read conversations" on public.conversations for select
  using (auth.uid() = participant_a or auth.uid() = participant_b);

create policy "Participants read messages" on public.messages for select
  using (exists (
    select 1 from public.conversations c
    where c.id = conversation_id and (auth.uid() = c.participant_a or auth.uid() = c.participant_b)
  ));
create policy "Users send own messages" on public.messages for insert to authenticated with check (auth.uid() = sender_id);

create policy "Stories are public" on public.stories for select using (true);
create policy "Users create own stories" on public.stories for insert to authenticated with check (auth.uid() = user_id);
create policy "Users delete own stories" on public.stories for delete using (auth.uid() = user_id);

create policy "Users read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users update own notifications" on public.notifications for update using (auth.uid() = user_id);

create policy "Users read own reports" on public.reports for select using (auth.uid() = reporter_id);
create policy "Users create reports" on public.reports for insert to authenticated with check (auth.uid() = reporter_id);

create policy "Users read own blocks" on public.blocks for select using (auth.uid() = blocker_id);
create policy "Users manage own blocks" on public.blocks for insert to authenticated with check (auth.uid() = blocker_id);
create policy "Users remove own blocks" on public.blocks for delete using (auth.uid() = blocker_id);
