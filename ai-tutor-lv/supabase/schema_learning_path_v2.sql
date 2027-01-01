-- Separate, low-stakes learning-path progress. Run only after review in a test database.
-- Do not infer completion from learning_path_progress (v1 self-marked progress).
create table if not exists public.learning_path_v2_lessons (
  lesson_id text primary key,
  bank_version integer not null check (bank_version > 0),
  check_questions jsonb not null check (jsonb_typeof(check_questions)='array' and jsonb_array_length(check_questions)>0),
  retry_questions jsonb not null check (jsonb_typeof(retry_questions)='array' and jsonb_array_length(retry_questions)>0)
);
create table if not exists public.learning_path_v2_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  bank_version integer not null,
  check_questions jsonb not null,
  retry_questions jsonb not null,
  current_questions jsonb not null,
  round integer not null default 0,
  first_score integer,
  first_total integer not null check(first_total > 0),
  expires_at timestamptz not null default now() + interval '90 minutes',
  completed_at timestamptz,
  last_response jsonb
);
create index if not exists learning_path_v2_attempts_user_expiry on public.learning_path_v2_attempts(user_id,expires_at);
create table if not exists public.learning_path_v2_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  bank_version integer not null,
  first_score integer not null,
  first_total integer not null,
  passed_at timestamptz not null default now(),
  primary key(user_id,lesson_id,bank_version),
  check(first_score between 0 and first_total and first_total>0)
);
alter table public.learning_path_v2_lessons enable row level security;
alter table public.learning_path_v2_attempts enable row level security;
alter table public.learning_path_v2_progress enable row level security;
revoke all on public.learning_path_v2_lessons, public.learning_path_v2_attempts, public.learning_path_v2_progress from public, anon, authenticated;

-- Do not expose answer keys or feedback for a not-yet-submitted question.
create or replace function public.learning_path_v2_public_questions(p_questions jsonb)
returns jsonb language sql volatile set search_path = '' as $$
  select coalesce(jsonb_agg(case when q->>'inputKind'='number' then (q - 'answer' - 'feedback' - 'options') || '{"options":[]}'::jsonb
    else (q - 'answer' - 'feedback' - 'options') || jsonb_build_object('options',(select coalesce(jsonb_agg(o order by random()),'[]'::jsonb) from jsonb_array_elements(q->'options') as opts(o))) end order by ord),'[]'::jsonb)
  from jsonb_array_elements(p_questions) with ordinality as x(q,ord)
$$;
revoke all on function public.learning_path_v2_public_questions(jsonb) from public, anon, authenticated;

create or replace function public.learning_path_v2_get_progress()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authorized'; end if;
  return jsonb_build_object('completed',coalesce(
    (select jsonb_agg(p.lesson_id order by p.lesson_id) from public.learning_path_v2_progress p
    join public.learning_path_v2_lessons l on l.lesson_id=p.lesson_id and l.bank_version=p.bank_version
    where p.user_id=uid),'[]'::jsonb));
end;
$$;

create or replace function public.learning_path_v2_start(p_lesson_id text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  bank public.learning_path_v2_lessons%rowtype;
  attempt public.learning_path_v2_attempts%rowtype;
  shuffled jsonb;
begin
  if uid is null then raise exception 'not authorized'; end if;
  select * into bank from public.learning_path_v2_lessons where lesson_id=p_lesson_id;
  if not found then raise exception 'unknown lesson'; end if;
  -- Remove only this user's expired transient attempts. A fresh start replaces that user's unfinished attempt.
  delete from public.learning_path_v2_attempts where user_id=uid and (expires_at<now() or (lesson_id=p_lesson_id and completed_at is null));
  select jsonb_agg(q order by random()) into shuffled from jsonb_array_elements(bank.check_questions) as x(q);
  insert into public.learning_path_v2_attempts(user_id,lesson_id,bank_version,check_questions,retry_questions,current_questions,first_total)
  values(uid,bank.lesson_id,bank.bank_version,bank.check_questions,bank.retry_questions,shuffled,jsonb_array_length(shuffled))
  returning * into attempt;
  return jsonb_build_object('attemptId',attempt.id,'round',0,'questions',public.learning_path_v2_public_questions(shuffled));
end;
$$;

create or replace function public.learning_path_v2_submit(p_attempt_id uuid,p_round integer,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  attempt public.learning_path_v2_attempts%rowtype;
  q jsonb;
  n integer;
  score integer := 0;
  selected text;
  is_correct boolean;
  misses jsonb := '[]'::jsonb;
  skills text[] := '{}'::text[];
  next_bank jsonb;
  next_set jsonb := '[]'::jsonb;
  result jsonb;
begin
  if uid is null then raise exception 'not authorized'; end if;
  select * into attempt from public.learning_path_v2_attempts where id=p_attempt_id and user_id=uid for update;
  if not found then raise exception 'attempt not found'; end if;
  if p_round=attempt.round-1 and attempt.last_response is not null then return attempt.last_response; end if;
  if attempt.completed_at is not null or attempt.expires_at<now() or p_round is distinct from attempt.round then
    raise exception 'attempt expired or round mismatch';
  end if;
  if p_answers is null or jsonb_typeof(p_answers)<>'object' then raise exception 'invalid answers'; end if;
  n:=jsonb_array_length(attempt.current_questions);
  if (select count(*) from jsonb_object_keys(p_answers))<>n then raise exception 'all questions must be answered'; end if;
  for q in select value from jsonb_array_elements(attempt.current_questions) loop
    if not (p_answers ? (q->>'id')) or jsonb_typeof(p_answers->(q->>'id'))<>'string'
    then raise exception 'invalid answer selection'; end if;
    selected:=p_answers->>(q->>'id');
    if q->>'inputKind'='number' then
      if char_length(selected)>500 then raise exception 'invalid numeric answer'; end if;
      selected:=btrim(selected, chr(9) || chr(10) || chr(11) || chr(12) || chr(13) || chr(32) || chr(160) || chr(5760) || chr(8192) || chr(8193) || chr(8194) || chr(8195) || chr(8196) || chr(8197) || chr(8198) || chr(8199) || chr(8200) || chr(8201) || chr(8202) || chr(8232) || chr(8233) || chr(8239) || chr(8287) || chr(12288) || chr(65279));
      if char_length(selected)>14 or selected !~ '^-?[0-9]{1,6}([.,][0-9]{1,6})?$' then raise exception 'invalid numeric answer'; end if;
      is_correct:=replace(selected,',','.')::numeric=replace(q->>'answer',',','.')::numeric;
    else
      if not ((q->'options') ? selected) then raise exception 'invalid answer selection'; end if;
      is_correct:=selected=q->>'answer';
    end if;
    if is_correct then score:=score+1;
    else
      skills:=array_append(skills,q->>'skill');
      misses:=misses || jsonb_build_array(case when q->>'inputKind'='number' then (q-'answer'-'options')||'{"options":[]}'::jsonb else q-'answer' end);
    end if;
  end loop;
  if attempt.round=0 then attempt.first_score:=score; end if;
  if score=n then
    insert into public.learning_path_v2_progress(user_id,lesson_id,bank_version,first_score,first_total)
      values(uid,attempt.lesson_id,attempt.bank_version,attempt.first_score,attempt.first_total)
      on conflict (user_id,lesson_id,bank_version) do nothing;
  else
    next_bank:=case when attempt.round%2=0 then attempt.retry_questions else attempt.check_questions end;
    select coalesce(jsonb_agg(x order by random()),'[]'::jsonb) into next_set
      from jsonb_array_elements(next_bank) as rows(x) where x->>'skill'=any(skills);
    if jsonb_array_length(next_set)<>cardinality(skills) then raise exception 'question bank mismatch'; end if;
  end if;
  result:=jsonb_build_object(
    'attemptId',attempt.id,'round',attempt.round+1,'passed',score=n,
    'firstScore',attempt.first_score,'firstTotal',attempt.first_total,'score',score,'total',n,
    'missed',misses,'questions',public.learning_path_v2_public_questions(next_set)
  );
  update public.learning_path_v2_attempts set
    current_questions=next_set,round=attempt.round+1,first_score=attempt.first_score,
    completed_at=case when score=n then now() else null end,
    last_response=result,expires_at=now()+interval '90 minutes'
    where id=attempt.id;
  return result;
end;
$$;

revoke all on function public.learning_path_v2_get_progress() from public, anon;
revoke all on function public.learning_path_v2_start(text) from public, anon;
revoke all on function public.learning_path_v2_submit(uuid,integer,jsonb) from public, anon;
grant execute on function public.learning_path_v2_get_progress() to authenticated;
grant execute on function public.learning_path_v2_start(text) to authenticated;
grant execute on function public.learning_path_v2_submit(uuid,integer,jsonb) to authenticated;
