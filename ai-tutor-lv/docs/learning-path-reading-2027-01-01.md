# Learning-path reading lessons — 2027-01-01

## Scope
Original Latvian, textbook-style reading materials for all 83 currently implemented topics across six subjects (preparatory level through recommended grade 12/course IV). This is Maestro's own curriculum and not a reproduction of Soma.lv or a claim that the current topics exhaust the official programme. No copyrighted scores, melodies or recordings are added.

- 83 goals, worked examples, pitfall explanations and ungraded revealable self-checks.
- 191 explanatory sections; 11,246 words in original article text including supplements, excluding the existing recap, tables and captions.
- 39 topic-specific reference tables, 6 independently checked rhythm diagrams and a staff-reading illustration.
- Older concise theory is still available in an expandable recap. Selected learning references link to LNKC, the Latvian National Encyclopaedia and university music-theory resources.
- Direct reading without changing a saved attempt. From the reader the student can start the practice phase if no draft exists, or resume their existing attempt. The guided lesson still begins with theory, and optional theory reference is available in practice, targeted review and result views. The in-progress check/retry contains no theory panel.
- Repertoire and terminology supplements were added after comparing the practice/check/retry banks; mathematical examples and formulas were checked against topic definitions. This is supplementary instructional material for the existing 83 lessons, not a replacement for teacher-led full dictation, sight-singing, actual instrument playing or full formal exams.

## Verification
- `tsx scripts/verify-learning-path-reading.ts` checks exact topic coverage, unique goals/examples/self-checks, structural and content minimums, valid HTTPS references, tables and independent rhythm sums.
- TypeScript, targeted ESLint, 116 existing five-cycle regressions and full Next.js build passed on the reading implementation. The final grade-level table refinements passed the reading test again.
- No changes to existing questions, bank versions, server endpoints, tests of real learners, or Supabase data. The separate authenticated synthetic-account persistence check remains outstanding.
- Work only on `dot/learning-path-v2`; no public main merge.
- Deployed browser smoke results are recorded separately after Preview verification.
