-- Compatibility migration applied to the live Supabase project on 2026-11-08.
-- Run BEFORE schema_learning_features.sql and schema_practice.sql on a database that has the older tables.
-- Non-destructive: adds columns/indexes, replaces outdated functions, keeps the old practice_attempts table as practice_attempts_legacy.

-- 1. Learning features compatibility
alter table public.flashcard_progress add column if not exists known_count integer not null default 0;
alter table public.flashcard_progress alter column category drop not null;
update public.flashcard_progress set review_count = 0 where review_count is null;
alter table public.flashcard_progress alter column review_count set default 0;
alter table public.flashcard_progress add column if not exists updated_at timestamptz not null default now();
create unique index if not exists flashcard_progress_user_card_uidx on public.flashcard_progress (user_id, card_id);

alter table public.learning_path_progress add column if not exists lesson_id text;
alter table public.learning_path_progress alter column module_id drop not null;
create unique index if not exists learning_path_progress_user_lesson_uidx on public.learning_path_progress (user_id, lesson_id);

create unique index if not exists user_achievements_user_achievement_uidx on public.user_achievements (user_id, achievement_id);

alter table public.xp_transactions add column if not exists subject text;
alter table public.xp_transactions add column if not exists reason text;
alter table public.xp_transactions alter column activity_type set default 'learning';

do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('record_flashcard_review', 'start_quick_quiz', 'submit_quick_quiz_answer', 'complete_quick_quiz')
  loop
    execute 'drop function ' || r.sig;
  end loop;
end $$;

-- 2. Practice compatibility
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'practice_attempts' and column_name = 'session_id'
  ) and not exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'practice_attempts_legacy'
  ) then
    alter table public.practice_attempts rename to practice_attempts_legacy;
  end if;
end $$;

do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('complete_practice_attempt', 'start_practice_attempt', 'submit_practice_answer')
  loop
    execute 'drop function ' || r.sig;
  end loop;
end $$;
