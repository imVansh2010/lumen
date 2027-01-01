-- Lets a signed-in player delete their own account. It takes no id, so nobody can name another
-- player. Their save and Brain Scan attempts go with it, because both tables delete on cascade.
create function public.delete_own_account() returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid())
$$;
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
