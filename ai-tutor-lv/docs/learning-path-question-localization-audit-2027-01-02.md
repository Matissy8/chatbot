# Learning-path question localization audit – 2027-01-02

Scope: Maestro learning-path-v2, 83 lessons, all 1,284 practice/check/retry question variants. LV remains the canonical question/option/answer data used by the grading API and the stored database. Display text is localized separately.

## Implementation and coverage

- 2,202 nonoverlapping exact LV-to-EN/RU text pairs: 1,624 primary, 178 theory/solfège, 400 form/instrumentation. The remaining recognised texts use explicit notation, number, rhythmic or grammatical templates, or existing dictionary entries. There are 2,808 distinct source strings across prompts, feedback and options.
- 3,852 variant/language runs (1,284 × 3), 0 missing localizations, 0 duplicate translated option labels, 0 canonical data mutation. The grading check exercised 13,830 option/language combinations; it is not a count of independent question variants.
- 428 practice, 428 knowledge-check and 428 retry variants preserved.
- `scripts/verify-learning-path-question-localization.ts` passed. `scripts/verify-form-instrument-localization.ts` independently passed 138 form/instrumentation variants × 3 and 15 transposition items × 3. Targeted ESLint and TypeScript checks passed on the working snapshot.

## Five distinct language and quality review directions

1. **Language/script coverage:** inspected all 2,808 distinct source strings' resolved English and Russian display labels for Latvian diacritics. Remaining EN occurrences were names, Latvian work titles, or clearly explained cultural terms. Russian preserved three original Latvian titles alongside Russian renderings. Familiar international note names, terms and notation may be identical; this is intentional.
2. **Numbers and rhythm:** checked every source/rendered string for digit sequence discrepancies; differences reflected spelled-out numbers, Roman-century notation or a figured-bass separator. Explicitly verified 1,5/2,5/3,5/4,5 are rendered with decimal points in EN but commas in RU. Rhythm formula and musical-symbol labels preserve structure. Numeral plural agreement checked in Russian for 1, 2–4, 5, 11–14, 21, 22 and 25.
3. **Note names, accidentals and notation:** checked representative note arrays, H and B Latvian-school letters, ♯/♭/♮, M53/m53/pl4. English uses fixed-do note names in the notation options and common international letters for key names. Russian displays do/re/mi-note names in Cyrillic. Corrected an English Fa♯/F♯ inconsistency in an accidental question.
4. **Context and grammar:** corrected exposed LV agreement for “vienu pustoni”, seven diēzi/bemoli phrases, seven mode captions, a redundant listening instruction, and feminine pulse-group choice labels without touching canonical keys. Corrected Russian/context-sensitive equivalents “Первая группа”, “Вторая группа” and “В первой/Во второй группе” while preserving “Во втором” for a musical sentence. Russian interval feedback uses correct numeral forms (e.g. 1 полутон, 0 полутонов). Reviewed phrasing of Russian texture comparison and clarified adjacent-note questions.
5. **Music meaning and grading:** compared terminology for major ninth, minor-major seventh, dominant-type seventh, augmented and diminished chords, and cadence/voice-leading terms. Confirmed no distinct options collapse to the same translation and that all canonical correct/incorrect option decisions and all-correct assessments survive language display. Independent form/instrumentation audit computed the 15 transposition examples.

No actual authenticated browser session, paid translation APIs, database mutation or production deployment performed by this review. Natural-language translation is susceptible to residual stylistic issues; these are five real review directions, not a claim that each text received five independent native-speaker reviews.
