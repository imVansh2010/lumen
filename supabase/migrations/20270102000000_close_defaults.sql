-- Supabase gives everybody, signed in or not, full rights to anything new in `public`. From here on a
-- new table or function is closed until a migration opens it, so forgetting a rule can't leak data.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from anon, authenticated;
-- Postgres itself also lets everybody run new functions, and that can't be set for one schema.
alter default privileges revoke execute on functions from public;

-- Only triggers use these. A trigger still runs when the player may not call its function.
revoke execute on function public.touch_save() from public, anon, authenticated;
revoke execute on function public.keep_most() from public, anon, authenticated;
revoke execute on function public.limit_attempts() from public, anon, authenticated;

-- The server sets updated_at.
revoke insert, update on public.saves from authenticated;
grant insert (user_id, data), update (user_id, data) on public.saves to authenticated;
