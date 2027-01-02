# Maestro release gate — 2027-01-02

Scope: `dot/learning-path-v2`, Vercel Preview and the dedicated `maestro-voice-test` Supabase project only. This is a staged release gate, not a guarantee of absolute correctness. Production data and deployment unchanged. Two synthetic test accounts created with owner approval, no real learner data.

## Account and learning-path verification (20 distinct checks)

| # | Check | Result / observed evidence |
|---|---|---|
| 1 | Guest escape to sign-in | Pass after adding guest exit control. |
| 2 | Valid password account A | Pass after document navigation fix; chat opened without manual reload. |
| 3 | Invalid password on B | Pass; English error, no login. |
| 4 | New profile and onboarding A | Pass after mirroring missing test-only consent schema from the existing production schema. |
| 5 | Student role/grade required B | Pass; without grade English validation prevented save; grade 6 saved. |
| 6 | Account language on sign-in | Pass: A Russian, B English; profile database independently verified. |
| 7 | Signed-out language change | Pass after document navigation fix (RU→EN without error). |
| 8 | Sign-out and subsequent sign-in B | Pass after fix, no manual reload. |
| 9 | Account-only server path | Pass: six subjects, server-based progress notice. |
| 10 | All six subject counts, stage and course filtering | Pass; theory 23, high-school filter 5 across I–IV years; free choice. |
| 11 | Theory reading and practice transition | Pass: preparatory notes and melodic directions. |
| 12 | Wrong practice feedback | Pass: selected Re–Do–Mi, correct Do–Re–Mi and explanation. |
| 13 | Language change preserves response and feedback | Pass: LV→EN retains selection and translated feedback. |
| 14 | Unfinished lesson resume after reload | Pass: second practice question restored, EN persisted. |
| 15 | Server start and independent assessment | Pass: five questions returned; no feedback before submission. |
| 16 | Wrong assessment and score | Pass: one wrong, first score 4/5, exactly one missed skill. |
| 17 | Targeted review then different retry | Pass: review followed by different 1-question assessment. |
| 18 | Cross-language retry grading | Pass: EN→RU, selected translated До, server accepted; first score 4/5 retained. |
| 19 | Completed progress persists across full reload | Pass: A 1/23 after refresh, database completion row confirmed. |
| 20 | Account separation | Pass: B 0/23 while A 1/23, then B 0/23 on exact new preview deployment after sign-in. |

Additional database check: 83/83 real test database lesson banks, wrong answer, targeted retry, progress and grants evaluated within rolled-back SQL subtransaction. 428 check + 428 retry items; exact bank fingerprint `428bdb649f5ee69f8add03cdacb66f63` matched source. Test-only missing user_consents table created with RLS and own-row policies, matching existing production schema; no production schema changes.

Releases: `8f01543` guest and terminology; `f2516b6` authentication transition verified in exact Vercel preview `https://ai-tutor-bhsgrjhz8-maestro-1551.vercel.app/`; `da09a1c` localizes chat error prefix, automated i18n 20/20. Ear-training old regression fixture updated for all 3 current difficulty levels, 300 seed scenarios pass. All 100x curriculum checks and 116 follow-up checks pass, 1440 period generation pass, TypeScript pass.

## Remaining gate: 20 actual AI response tests

Test authenticated chat reached application API but responded that it could not read account plan. Test database has plan, chat/message tables and reservation/confirmation functions; the Vercel preview currently inherits the production service key, with no override for this branch. Need owner approval to configure the existing dedicated test project's service key as a sensitive, preview-branch-only Vercel variable. Do not copy production keys, change production environment, or disclose credentials. One failed request is not an answered test. After correct isolated credential configuration, redeploy and run 20 distinct real-provider prompts across LV/EN/RU and language switching with independent answers. Verify no provider fallback is mistaken for provider success. Fix issues and rerun. Publish only once relevant release gates are satisfied.

## Release and next phase

After tests: verify production main unchanged until deployment, production SQL objects absent; additive v2 schema and exact seed in a transaction; enable account feature in production only after matching checksum and grants. Merge reviewed test branch and verify Vercel production deployment; rollback if any critical regression, preserve former deployment/data. After successful publication, generate 500 distinct improvements, evaluate impact/novelty/feasibility/risk, select 50 best in five groups of ten and develop/test staged in isolated branch, not directly on production.