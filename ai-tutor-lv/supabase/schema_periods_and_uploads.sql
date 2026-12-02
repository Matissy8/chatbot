-- Run after schema_chat_xp.sql in the Supabase SQL Editor.
-- Adds private chat attachments, generated musical periods and homework submissions with XP.

-- 1. Private Storage bucket for chat files and sheet-music photos (max 10 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'chat-attachments',
  'chat-attachments',
  false,
  10485760,
  array[
    'image/png',
    'image/jpeg',
    'image/webp',
    'application/pdf',
    'application/xml',
    'text/xml',
    'application/vnd.recordare.musicxml+xml'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Files live in {user_id}/{chat_id}/{uuid}.{ext}; every policy pins the first folder to the caller.
drop policy if exists "chat_attachments_insert_own" on storage.objects;
create policy "chat_attachments_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "chat_attachments_select_own" on storage.objects;
create policy "chat_attachments_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "chat_attachments_update_own" on storage.objects;
create policy "chat_attachments_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "chat_attachments_delete_own" on storage.objects;
create policy "chat_attachments_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'chat-attachments'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 2. Attachment metadata and analysis summary.
create table if not exists public.chat_attachments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  chat_id uuid references public.chats (id) on delete set null,
  storage_path text not null,
  file_name text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 10485760),
  analysis_summary text,
  detected_issues jsonb not null default '[]'::jsonb,
  extracted_notation jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_attachments_user_created
  on public.chat_attachments (user_id, created_at desc);
create index if not exists idx_chat_attachments_chat
  on public.chat_attachments (chat_id);

alter table public.chat_attachments enable row level security;

drop policy if exists "chat_attachments_row_own" on public.chat_attachments;
create policy "chat_attachments_row_own"
  on public.chat_attachments for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 3. Generated musical periods.
create table if not exists public.musical_periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  chat_id uuid references public.chats (id) on delete set null,
  mode text not null check (mode in ('soprano_only', 'bass_only', 'satb_period')),
  key_name_lv text not null,
  time_signature text not null check (time_signature in ('2/4', '3/4', '4/4', '3/8', '6/8')),
  length_bars integer not null check (length_bars in (8, 16)),
  cadence_type text not null check (cadence_type in ('authentic', 'plagal', 'deceptive')),
  level text not null default 'intermediate',
  requirements jsonb not null default '{}'::jsonb,
  notation_data jsonb not null,
  validation_report jsonb not null,
  is_valid boolean not null default false,
  attempts_used integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_musical_periods_user_created
  on public.musical_periods (user_id, created_at desc);

alter table public.musical_periods enable row level security;

drop policy if exists "musical_periods_row_own" on public.musical_periods;
create policy "musical_periods_row_own"
  on public.musical_periods for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 4. Checked student submissions. Rows and XP are written only by save_period_submission_and_xp.
create table if not exists public.period_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period_id uuid references public.musical_periods (id) on delete set null,
  attachment_id uuid not null references public.chat_attachments (id) on delete cascade,
  ai_feedback text not null,
  harmony_errors jsonb not null default '[]'::jsonb,
  score integer check (score >= 0 and score <= 100),
  xp_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_period_submissions_user
  on public.period_submissions (user_id, created_at desc);

alter table public.period_submissions enable row level security;

drop policy if exists "period_submissions_row_own" on public.period_submissions;
drop policy if exists "period_submissions_select_own" on public.period_submissions;
create policy "period_submissions_select_own"
  on public.period_submissions for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.period_submissions from anon, authenticated;
grant select on public.period_submissions to authenticated;

-- 5. Records a checked submission and awards XP. Only the server (service role) may call it,
-- because the score comes from the AI analysis and must not be chosen by the client.
-- At most 5 submissions per Riga calendar day earn XP.
create or replace function public.save_period_submission_and_xp(
  p_user_id uuid,
  p_attachment_id uuid,
  p_period_id uuid,
  p_ai_feedback text,
  p_harmony_errors jsonb,
  p_score integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_submission_id uuid;
  v_xp integer;
  v_score integer := greatest(0, least(100, coalesce(p_score, 0)));
  v_period_id uuid;
  v_rewarded_today integer;
begin
  if not exists (
    select 1 from public.chat_attachments
    where id = p_attachment_id and user_id = p_user_id
  ) then
    raise exception 'attachment not found';
  end if;

  select id into v_period_id from public.musical_periods
  where id = p_period_id and user_id = p_user_id;

  select count(*) into v_rewarded_today
  from public.period_submissions
  where user_id = p_user_id
    and xp_awarded > 0
    and created_at >= date_trunc('day', now() at time zone 'Europe/Riga') at time zone 'Europe/Riga';

  v_xp := case
    when v_rewarded_today >= 5 then 0
    when v_score >= 85 then 35
    when v_score >= 60 then 25
    else 15
  end;

  insert into public.period_submissions (user_id, period_id, attachment_id, ai_feedback, harmony_errors, score, xp_awarded)
  values (p_user_id, v_period_id, p_attachment_id, p_ai_feedback, coalesce(p_harmony_errors, '[]'::jsonb), v_score, v_xp)
  returning id into v_submission_id;

  if v_xp > 0 then
    insert into public.profiles (id, display_name)
    values (p_user_id, 'Skolēns')
    on conflict (id) do nothing;

    insert into public.xp_transactions (user_id, amount, reason, subject)
    values (p_user_id, v_xp, 'Nošu darba analīze', 'Harmonija');

    update public.profiles
    set xp = xp + v_xp
    where id = p_user_id;
  end if;

  return jsonb_build_object('submissionId', v_submission_id, 'xpAwarded', v_xp);
end;
$$;

revoke all on function public.save_period_submission_and_xp(uuid, uuid, uuid, text, jsonb, integer) from public, anon, authenticated;
grant execute on function public.save_period_submission_and_xp(uuid, uuid, uuid, text, jsonb, integer) to service_role;

notify pgrst, 'reload schema';
