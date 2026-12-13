insert into storage.buckets (id, name, public)
values ('posts', 'posts', true), ('stories', 'stories', true), ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Public read media" on storage.objects
  for select using (bucket_id in ('posts','stories','avatars'));

create policy "Authenticated upload own media" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('posts','stories','avatars') and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Owners update own media" on storage.objects
  for update to authenticated
  using (bucket_id in ('posts','stories','avatars') and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Owners delete own media" on storage.objects
  for delete to authenticated
  using (bucket_id in ('posts','stories','avatars') and (storage.foldername(name))[1] = auth.uid()::text);
