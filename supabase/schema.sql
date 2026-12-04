-- Range Book: run this once in Supabase → SQL Editor → New query → Run.
-- Upgrading an older install? Run just this line:
--   alter table public.records drop constraint if exists records_kind_check;
-- One table holds every synced record; row-level security limits each user to their own rows.

create table if not exists public.records (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null,
  kind       text        not null check (char_length(kind) between 1 and 20),
  data       jsonb       not null default '{}'::jsonb,
  updated_at bigint      not null,            -- client edit time (ms); newest edit wins
  deleted    boolean     not null default false,
  server_at  timestamptz not null default now(), -- set by the server on every write; used to pull changes
  primary key (user_id, id)
);
create index if not exists records_user_server_at on public.records (user_id, server_at);

-- Newer Supabase projects don't expose new tables automatically: grant signed-in users access.
-- Row-level security below still limits each user to their own rows; signed-out visitors get nothing.
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.records to authenticated;
revoke all on table public.records from anon;

alter table public.records enable row level security;
drop policy if exists "records: own rows" on public.records;
create policy "records: own rows" on public.records
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Keep the newest edit and stamp server time on every write.
create or replace function public.records_touch() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return old;            -- an older edit never overwrites a newer one
  end if;
  new.server_at := clock_timestamp();
  return new;
end $$;
drop trigger if exists records_touch on public.records;
create trigger records_touch before insert or update on public.records
  for each row execute function public.records_touch();

-- Private bucket for target photos. Files live at <user id>/<photo id>.jpg.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('targets', 'targets', false, 10485760, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "targets: read own"   on storage.objects;
drop policy if exists "targets: add own"    on storage.objects;
drop policy if exists "targets: update own" on storage.objects;
drop policy if exists "targets: delete own" on storage.objects;
create policy "targets: read own" on storage.objects for select to authenticated
  using (bucket_id = 'targets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "targets: add own" on storage.objects for insert to authenticated
  with check (bucket_id = 'targets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "targets: update own" on storage.objects for update to authenticated
  using (bucket_id = 'targets' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "targets: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'targets' and (storage.foldername(name))[1] = auth.uid()::text);
