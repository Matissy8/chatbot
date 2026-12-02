-- Per-user UI preferences (position of the floating Maestro help button).
-- Safe to run more than once.

create table if not exists public.user_ui_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  floating_assistant_x double precision not null default 1,
  floating_assistant_y double precision not null default 0.88,
  updated_at timestamptz not null default now(),
  constraint assistant_x_range check (floating_assistant_x >= 0 and floating_assistant_x <= 1),
  constraint assistant_y_range check (floating_assistant_y >= 0 and floating_assistant_y <= 1)
);

alter table public.user_ui_preferences enable row level security;

drop policy if exists "Read own UI preferences" on public.user_ui_preferences;
create policy "Read own UI preferences"
  on public.user_ui_preferences for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Insert own UI preferences" on public.user_ui_preferences;
create policy "Insert own UI preferences"
  on public.user_ui_preferences for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Update own UI preferences" on public.user_ui_preferences;
create policy "Update own UI preferences"
  on public.user_ui_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.user_ui_preferences from public, anon, authenticated;
grant select, insert, update on table public.user_ui_preferences to authenticated;

notify pgrst, 'reload schema';
