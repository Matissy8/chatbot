-- Run after schema_chat_xp.sql in the Supabase SQL Editor.
-- Adds the Socratic study-mode flag for chats and per-user saved notes. Safe to run more than once.

alter table public.chats
  add column if not exists study_mode boolean not null default false;

create table if not exists public.saved_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  chat_id uuid references public.chats (id) on delete set null,
  message_id text,
  subject text not null default 'Mūzikas teorija' check (char_length(subject) between 1 and 80),
  title text not null check (char_length(title) between 1 and 160),
  content text not null check (char_length(content) between 1 and 12000),
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_saved_notes_user_pinned_created
  on public.saved_notes (user_id, is_pinned desc, created_at desc);

create or replace function public.set_saved_notes_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_saved_notes_updated_at on public.saved_notes;
create trigger trg_saved_notes_updated_at
  before update on public.saved_notes
  for each row execute function public.set_saved_notes_updated_at();

alter table public.saved_notes enable row level security;

drop policy if exists "saved_notes_own_all" on public.saved_notes;
create policy "saved_notes_own_all"
  on public.saved_notes for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.saved_notes from public, anon, authenticated;
grant select, insert, update, delete on table public.saved_notes to authenticated;

notify pgrst, 'reload schema';
