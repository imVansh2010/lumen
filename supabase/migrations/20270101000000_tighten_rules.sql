-- Small gaps in the first two versions. Nothing here changes what a player can do in the game.

-- Only the trigger on `saves` needs this function. Without this, anybody could call it through the
-- API without signing in, and keep the database busy.
revoke execute on function public.most(jsonb, jsonb) from public, anon;
grant execute on function public.most(jsonb, jsonb) to authenticated;

-- `not valid` leaves the rows that are already there alone.
alter table public.saves
  add constraint saves_data_is_object check (jsonb_typeof(data) = 'object') not valid;

-- The game sends its latest attempts again with every save. At the limit, that raised an error even
-- for attempts already in the table, and the save then counted as unsent for good.
create or replace function public.limit_attempts() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from public.scan_attempts
    where user_id = new.user_id and kind = new.kind and taken_at = new.taken_at
  ) then
    return new; -- the primary key turns it away
  end if;
  if (select count(*) from public.scan_attempts where user_id = new.user_id) >= 50 then
    raise exception 'too many attempts';
  end if;
  return new;
end;
$$;
