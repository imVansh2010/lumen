-- Two things the first version could lose: progress, when an older copy of a save arrived after a
-- newer one, and Brain Scan scores, when the quiz was taken again.

-- The higher number for every key of two objects such as {"1": 4, "2": 1}.
create function public.most(a jsonb, b jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_object_agg(key, top), '{}'::jsonb) from (
    select key, max(value::numeric) as top from (
      select * from jsonb_each_text(coalesce(a, '{}'::jsonb))
      union all
      select * from jsonb_each_text(coalesce(b, '{}'::jsonb))
    ) as pairs group by key
  ) as merged
$$;

-- Runs on every change to a save, so that progress only goes backwards when the player resets it.
create function public.keep_most() returns trigger language plpgsql set search_path = '' as $$
declare
  old_rules int[] := array[coalesce((old.data->>'reset')::int, 0), coalesce((old.data->>'progressVersion')::int, 0)];
  new_rules int[] := array[coalesce((new.data->>'reset')::int, 0), coalesce((new.data->>'progressVersion')::int, 0)];
  old_wipes int := coalesce((old.data->'progress'->>'wipes')::int, 0);
  new_wipes int := coalesce((new.data->'progress'->>'wipes')::int, 0);
  old_quiz int := coalesce((old.data->>'scanVersion')::int, 0);
  new_quiz int := coalesce((new.data->>'scanVersion')::int, 0);
  scan jsonb;
begin
  -- A page left open from before an update must not undo what newer rules wrote.
  if new_rules < old_rules then
    new.data := old.data;
    return new;
  end if;
  if new_rules > old_rules then
    return new;
  end if;

  if new_wipes < old_wipes then
    new.data := jsonb_set(new.data, '{progress}', old.data->'progress');
  elsif new_wipes = old_wipes and new.data ? 'progress' and old.data ? 'progress' then
    new.data := jsonb_set(new.data, '{progress,done}', public.most(old.data->'progress'->'done', new.data->'progress'->'done'));
    new.data := jsonb_set(new.data, '{progress,stars}', public.most(old.data->'progress'->'stars', new.data->'progress'->'stars'));
  end if;

  if new_quiz < old_quiz then
    new.data := jsonb_set(new.data, '{scan}', coalesce(old.data->'scan', '{}'::jsonb));
    new.data := jsonb_set(new.data, '{scanVersion}', to_jsonb(old_quiz));
  elsif new_quiz = old_quiz then
    scan := coalesce(new.data->'scan', '{}'::jsonb);
    -- The first score is the "before" one. The "after" one is whichever was taken last.
    if old.data->'scan' ? 'pre' then
      scan := jsonb_set(scan, '{pre}', old.data->'scan'->'pre');
    end if;
    if old.data->'scan' ? 'post'
       and (not scan ? 'post' or old.data->'scan'->'post'->>'at' > scan->'post'->>'at') then
      scan := jsonb_set(scan, '{post}', old.data->'scan'->'post');
    end if;
    new.data := jsonb_set(new.data, '{scan}', scan);
  end if;
  return new;
end;
$$;
create trigger keep_most before update on public.saves
  for each row execute function public.keep_most();

-- Every Brain Scan anyone finishes. Rows are only ever added. Players can't change or delete them.
create table public.scan_attempts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('pre', 'post')),
  taken_at timestamptz not null,
  quiz_version int not null check (quiz_version > 0),
  score int not null,
  total int not null check (total between 1 and 100),
  modules jsonb not null check (jsonb_typeof(modules) = 'array' and pg_column_size(modules) < 500),
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 20000),
  received_at timestamptz not null default now(),
  primary key (user_id, kind, taken_at),
  check (score between 0 and total)
);

alter table public.scan_attempts enable row level security;
revoke all on public.scan_attempts from anon, authenticated;
grant select on public.scan_attempts to authenticated;
-- The server sets received_at.
grant insert (user_id, kind, taken_at, quiz_version, score, total, modules, answers)
  on public.scan_attempts to authenticated;

create policy "read own attempts" on public.scan_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "add own attempts" on public.scan_attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);

-- Far more than anybody needs, so that one account can't fill the database.
create function public.limit_attempts() returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.scan_attempts where user_id = new.user_id) >= 50 then
    raise exception 'too many attempts';
  end if;
  return new;
end;
$$;
create trigger limit_attempts before insert on public.scan_attempts
  for each row execute function public.limit_attempts();
