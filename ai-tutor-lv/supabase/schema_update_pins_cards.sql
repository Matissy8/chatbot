-- Run once in Supabase SQL Editor (after schema_full.sql / schema_learning_features.sql).
-- 1) Chat pinning.
-- 2) Extended flashcard allow-list (the RPC validates card ids server-side).

alter table public.chats
  add column if not exists is_pinned boolean not null default false;

create index if not exists chats_user_pinned_idx
  on public.chats (user_id, is_pinned desc, updated_at desc);

create or replace function public.record_flashcard_review(p_card_id text, p_knew boolean)
returns table (known_count integer, review_count integer, streak integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then raise exception 'not authorized'; end if;
  if p_card_id is null or p_knew is null or p_card_id not in (
    'allegro', 'andante', 'forte', 'piano', 'crescendo',
    'diminuendo', 'staccato', 'legato', 'perfect-fifth', 'dominant-seventh',
    'note-h-b', 'enharmonism', 'tritone', 'thirds', 'd7-inversions',
    'vii7-dim', 'tempo-rubato', 'smorzando', 'darzins-valsis', 'skanurinda',
    'diezs', 'bemols', 'bekars', 'dubultdiezs', 'dubultbemols',
    'diatonic-semitone', 'chromatic-semitone', 'sinkope', 'triole', 'kvartole',
    'kvintole', 'uztakts', 'jauktie-taktsmeri', 'alla-breve', 'paralelas-tonalitates',
    'vienvarda-tonalitates', 'harmonic-major', 'harmonic-minor', 'melodic-minor', 'pentatonika',
    'dorian', 'phrygian', 'lydian', 'mixolydian', 'raksturigie-intervali',
    'intervala-apversums', 'konsonanse', 'disonanse', 'nona', 'decima',
    'transpozicija', 'sekvence', 'alta-tenora-atslegas', 'grave-largo', 'adagio-andante',
    'moderato-allegretto', 'allegro-vivace-presto', 'accelerando-stringendo', 'ritardando-rallentando', 'sforzando',
    'sekstakords', 'kvartsekstakords', 'd65', 'd43', 'd2',
    'ievadseptakords', 'ii7', 'k64', 'pilna-kadence', 'autentiska-kadence',
    'plagala-kadence', 'partraukta-kadence', 'frigiskais-apgrozijums', 'dubultdominante', 'blakusdominante',
    'novirziens', 'modulacija', 'neapolitan-sixth', 'ergelpunkts', 'periods',
    'rondo', 'variaciju-forma', 'sonatas-allegro', 'polifonija', 'homofonija',
    'imitacija-kanons', 'fuga', 'basso-ostinato', 'baroka-svita', 'klasiska-simfonija',
    'uvertira', 'recitativs-arija', 'leitmotivs', 'a-cappella', 'treble-clef-line',
    'bass-clef-line', 'middle-c-two-clefs', 'clef-alto', 'clef-tenor', 'key-vs-local-accidental',
    'order-sharps', 'order-flats', 'ledger-lines', 'repeat-first-second', 'octave-sign',
    'metric-beat', 'meter-numerator', 'meter-denominator', 'meter-3-4', 'meter-6-8',
    'meter-9-8', 'meter-12-8', 'dotted-quarter', 'double-dot', 'tie-versus-slur',
    'hemiola-basic', 'offbeat', 'interval-perfect-unison', 'interval-minor-second', 'interval-major-second',
    'interval-minor-third-notes', 'interval-major-third-notes', 'interval-perfect-fourth', 'interval-diminished-fourth', 'interval-minor-sixth',
    'interval-major-sixth', 'interval-minor-seventh', 'interval-major-seventh', 'interval-perfect-octave', 'interval-inversion-example',
    'scale-major-pattern', 'scale-natural-minor-pattern', 'scale-tonic', 'scale-leading-note', 'scale-g-major',
    'scale-d-major', 'scale-f-major', 'scale-bes-major', 'scale-c-major-relative', 'scale-e-minor-relative',
    'scale-a-harmonic-minor', 'scale-circle-next-key', 'chord-major-triad', 'chord-minor-triad', 'chord-dim-triad',
    'chord-aug-triad', 'chord-major-first-inversion', 'chord-major-second-inversion', 'chord-g7-third-inversion', 'chord-ordinary-seventh',
    'chord-major-seventh-vs-dominant', 'chord-a-minor-dominant', 'harmony-functions-c-major', 'harmony-dominant-tritone', 'harmony-half-cadence',
    'harmony-pivot', 'harmony-preparation', 'harmony-passing-tone', 'form-binary', 'form-ternary',
    'form-refrain', 'form-ostinato', 'form-sonata-recap', 'form-coda', 'form-cadenza',
    'form-monophony', 'ensemble-brass', 'instruments-tuba-family', 'instruments-sax-woodwind', 'instruments-oboe-double-reed',
    'instruments-trombone-slide', 'instruments-transpose-bb', 'instruments-transpose-f', 'playing-pizzicato-arco', 'playing-portato',
    'playing-glissando', 'playing-arpeggio', 'playing-trill', 'dynamic-pp-ff', 'dynamic-sudden-vs-gradual',
    'dynamic-hairpin', 'tempo-beat-bpm', 'tempo-return', 'tempo-fermata'
  ) then raise exception 'unknown flashcard'; end if;

  insert into public.flashcard_progress (user_id, card_id, known_count, review_count)
  values (current_user_id, p_card_id, case when p_knew then 1 else 0 end, case when p_knew then 0 else 1 end)
  on conflict (user_id, card_id) do update set
    known_count = public.flashcard_progress.known_count + case when p_knew then 1 else 0 end,
    review_count = public.flashcard_progress.review_count + case when p_knew then 0 else 1 end,
    updated_at = now();

  return query
  select f.known_count, f.review_count, public.record_learning_activity(current_user_id)
  from public.flashcard_progress f
  where f.user_id = current_user_id and f.card_id = p_card_id;
end;
$$;

revoke all on function public.record_flashcard_review(text, boolean) from public, anon;
grant execute on function public.record_flashcard_review(text, boolean) to authenticated;
