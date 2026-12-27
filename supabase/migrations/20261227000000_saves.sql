-- One saved game for each account.
create table public.saves (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 20000),
  updated_at timestamptz not null default now()
);

-- A player can only see and change their own row. Nobody signed out can touch the table.
alter table public.saves enable row level security;
revoke all on public.saves from anon, authenticated;
grant select, insert, update on public.saves to authenticated;

create policy "read own save" on public.saves for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own save" on public.saves for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "change own save" on public.saves for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create function public.touch_save() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger touch_save before update on public.saves
  for each row execute function public.touch_save();
