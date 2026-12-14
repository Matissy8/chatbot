-- Additive migration. Run after schema_chat_xp.sql.
-- Student browsers have no direct access to either the table or the award RPC.
create table if not exists public.topic_listening_xp_rounds (
  round_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  points_tenths integer not null check (points_tenths >= 0),
  possible_tenths integer not null check (possible_tenths between 0 and 300 and possible_tenths >= points_tenths),
  xp_awarded integer not null check (xp_awarded between 0 and 150),
  created_at timestamptz not null default now()
);

alter table public.topic_listening_xp_rounds enable row level security;
revoke all on public.topic_listening_xp_rounds from anon, authenticated;

create or replace function public.record_topic_listening_xp(
  p_round_id uuid, p_user_id uuid, p_points_tenths integer, p_possible_tenths integer
)
returns table (xp_awarded integer, points_tenths integer, possible_tenths integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  earned integer;
  prior public.topic_listening_xp_rounds%rowtype;
begin
  if p_round_id is null or p_user_id is null or p_points_tenths is null or p_possible_tenths is null
    or p_points_tenths < 0 or p_possible_tenths < p_points_tenths or p_possible_tenths > 300 then
    raise exception 'invalid listening score';
  end if;
  -- 5 XP per point; the integer calculation rounds up at .65 exactly.
  earned := (p_points_tenths * 50 + 35) / 100;

  insert into public.topic_listening_xp_rounds (round_id, user_id, points_tenths, possible_tenths, xp_awarded)
  values (p_round_id, p_user_id, p_points_tenths, p_possible_tenths, earned)
  on conflict (round_id) do nothing
  returning * into prior;

  if not found then
    select r.* into prior from public.topic_listening_xp_rounds r
    where r.round_id = p_round_id and r.user_id = p_user_id;
    if not found then raise exception 'round not found'; end if;
    return query select prior.xp_awarded, prior.points_tenths, prior.possible_tenths;
    return;
  end if;

  if earned > 0 then
    insert into public.profiles (id, display_name) values (p_user_id, 'Skolēns')
    on conflict (id) do nothing;
    insert into public.xp_transactions (user_id, amount, reason, subject)
    values (p_user_id, earned, 'Pabeigta tēmu klausīšanās viktorīna', 'Mūzikas literatūra');
    update public.profiles p set xp = p.xp + earned where p.id = p_user_id;
  end if;

  return query select earned, p_points_tenths, p_possible_tenths;
end;
$$;

revoke all on function public.record_topic_listening_xp(uuid, uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.record_topic_listening_xp(uuid, uuid, integer, integer) to service_role;
