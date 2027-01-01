# Maestro reading audit: cycles 09–10 (50 checks each)

Baseline: `205ca20d3ed883ca155c13ec6397a68f92c5d56f`, branch `dot/learning-path-v2`, checked 1 January 2027. Read-only examination of baseline source and existing bank; independent Node/React SSR, in-memory session-storage simulation and HSL contrast calculations. No production/test DB, browser UI, credentials, or question-bank mutations. This report is the only file written by this reviewer. PASS means the stated criterion passed, not all browser implementations were tested. FLAG includes confirmed defects, usability/robustness opportunities, and conditional risks explicitly identified as such (not all flags are bugs).

## Cycle 09 — reader UI, accessibility, responsive design and presentation
**Initial: 39 PASS, 11 FLAG, 50 total.**

| # | Result | Concrete criterion and evidence |
|---:|:---:|---|
| 01 | PASS | Exact curriculum article coverage: all 83 curriculum keys match readingGuides (existing reading verifier independently rerun). |
| 02 | PASS | Actual static markup renders all 83 articles without exception, not merely JSON validation. |
| 03 | PASS | All 83 rendered articles contain a goal block (`reading-goal`). |
| 04 | PASS | All 83 have h2 Teorija and exactly guide.sections.length+3 h3 (numbered sections, example, pitfall, self-check); correct local hierarchy under page h1. |
| 05 | PASS | Section titles unique within each of 83 articles (independent Set check); stable React keys. |
| 06 | PASS | Every article has a distinct example section (83/83 rendered `reading-example`). |
| 07 | PASS | Every article has a separate pitfall aside (83/83). |
| 08 | PASS | Every article has a separate self-check region (83/83). |
| 09 | PASS | Exactly three article disclosures each: answer, recap, further reading (83/83 SSR). |
| 10 | PASS | Each disclosure closed by default; 83/83 lack open attribute. This is concealment in normal UI, not cryptographic security. |
| 11 | PASS | Reading articles are non-assessed content and don't include forms or mandatory input/buttons (83/83 SSR have none; native summary used). |
| 12 | PASS | Unknown guide key falls back safely to original lesson.theory text (independent SSR with not-found key). |
| 13 | PASS | Guide text and sources rendered as React children/ordinary href; no HTML injection or arbitrary script in TheoryReading. |
| 14 | PASS | All 83 outputs each include exactly one opening and closing article landmark. |
| 15 | PASS | Staff SVG has role img + non-answer-leaking accessible label describing note series. |
| 16 | PASS | Staff illustration has separate figcaption explaining reading order. |
| 17 | PASS | Staff diagram contains nine labelled note positions Mi–Fa–Sol–La–Si–Do–Re–Mi–Fa, SVG x65..321 inside viewBox 360. |
| 18 | PASS | All 6 rhythm illustrations render SVG role img with meter and rhythm-text descriptions. |
| 19 | PASS | Every rhythm lesson has a figcaption (6) plus staff (1), 7/7 named illustrations. |
| 20 | PASS | All 39 tables have visible caption (SSR). |
| 21 | PASS | All 39 tables have exactly two th scope=col (SSR). |
| 22 | PASS | All 39 tables have one th scope=row for every data row (SSR). |
| 23 | PASS | Table layout fixed width, cells break-words; longest table token 23 characters (strinkšķināminstrumenti), so wrap is intentionally supported. Static only. |
| 24 | PASS | Reader p-4 / sm:p-7 padding adjusts at small screens; containers max-w-3xl, no fixed minimum width in reader itself. |
| 25 | PASS | Article paragraphs text-base with leading-7, goal leading-relaxed, no unjustified centre-align in body. |
| 26 | PASS | Longest continuous new section is 66 words (history:high-romantic); sectioning keeps reading chunks manageable. |
| 27 | PASS | All 83 source sets have matching target=_blank and rel=noopener noreferrer for every rendered link. |
| 28 | PASS | Source URLs distinct within each article (83/83). |
| 29 | PASS | Every source href parses as HTTPS; no unsupported URL scheme (existing verifier). Actual external content availability not retested here. |
| 30 | PASS | Source link labels are descriptive organisation + topic, not bare URL or click here. |
| 31 | FLAG | New-tab behaviour not disclosed in source links, despite target=_blank. Low-severity UX/accessibility: annotate '(atver jaunā cilnē)' once in source disclosure, or remove target. |
| 32 | FLAG | Dark mode article small text-primary against dark card contrast 3.20:1 (HSL243 75% 59% vs HSL0 0% 3.9%); tinted dark card 3.13:1. Add a legible theme-aware reading text accent, not blanket color change. |
| 33 | PASS | Light mode primary text on white 6.18:1, on light background 5.66:1 and 5%-tint card 5.74:1. |
| 34 | PASS | Body foreground contrast on light card 17.76:1, dark card 18.96:1; muted text light 6.12:1/dark 7.85:1. |
| 35 | PASS | High-contrast theme primary yellow against black is 19.56:1; maintain this if changing dark accent. |
| 36 | PASS | Source links have min-h-11 (44 CSS px at nominal 16px root) + clear underline; actual narrow device tap not retested. |
| 37 | PASS | All three article disclosure summaries have min-h-11 and focus-visible ring (source). |
| 38 | PASS | Read-only primary CTA and guided practice CTA have min-h-11, h-auto, whitespace-normal, flex wrapping; intended to fit phone widths. |
| 39 | FLAG | Every module list row has identical accessible names 'Lasīt teoriju' and 'Sākt'/'Turpināt'; screen-reader list of buttons does not identify topic. Add aria-label containing m.title (retain visible label in accessible name). |
| 40 | FLAG | All progressbars numerically labelled but not named; actual independent SSR Progress value=33 outputs role=progressbar aria-valuenow=33 aria-valuetext=33% without aria-label/labelledby. Name subject/module/stage progress. |
| 41 | FLAG | On reader/stage navigation, selected and phase effects scroll but do not focus new heading; removed focused buttons may leave keyboard focus on body. Add h1 tabIndex=-1 and focus({preventScroll:true}) on intentional new screens. |
| 42 | PASS | Opening new selected module/readOnly toggle resets main scrollTop via effect [selected,readOnly] at 205ca20. Dashboard main is the scroll container. Parent verified 320/390px live before this audit; no duplicate browser access. |
| 43 | PASS | New practice/check/review/retry phase triggers main top effect [phase] in LessonPlayer. |
| 44 | FLAG | Next question in same phase changes index, not phase; scroll/focus remains previous position, may hide question prompt after answering below fold. Add per-question (index/cycle) navigation reset and focus prompt. |
| 45 | FLAG | Stage chips distinguish active phase only by CSS; no aria-current or other non-color cue. Add aria-current=step and visual active status (e.g. bold) for active chip; review is treniņš, summary/done are pārbaude. |
| 46 | FLAG | AppProvider sets documentElement.lang=language but new content is Latvian-only by design; article/fallback and path views don't mark lang=lv. EN/RU user screen reader may mispronounce Latvian. Add lang=lv to path wrapper/article. |
| 47 | FLAG | Self-check summary remains 'Parādīt atbildi' even when open, with fixed down arrow. Change visible/accessibility label to 'Paslēpt atbildi' while open; use native onToggle/state or group-open CSS. |
| 48 | FLAG | Four rhythm topics (pulse, simple-meter, rhythm-notes, high-rhythm) have optional LearningPathTapPractice in guided theory but no component in readOnly screen. Reader→practice silently skips this accessible training entry. Render the same voluntary tap practice below read-only article (no progress mutation). |
| 49 | PASS | Native details/summary supports ordinary keyboard activation; self-check answer does not require JavaScript-specific click handler. |
| 50 | FLAG | Conditional narrow-screen risk, not live reproduced: summary retry CTA 'Atkārtot kļūdas un pārbaudīt vēlreiz' uses default Button whitespace-nowrap and Card overflow-hidden; 320px width and 2×16px card padding leave limited row. Use min-h-11 h-auto max-w-full whitespace-normal text-wrap and shrink-0 icon; verify actual phone and zoom. |

### Cycle 09 implementation suggestions
Scope improvements to the reading and lesson screens; don't globally alter other app modules without a reason. Keep accessible text plus default focus-visible ring. On dark reader, use a contrast-safe accent e.g. dark:text-violet-300 subject to high-contrast mode, or a scoped CSS variable with high-contrast override. Mark aria-current on active step, set aria-label for Progress instances. Have screen-transition effect use correct main ref and h1 focus. Closed details answer is intentionally present in DOM and never graded; change the label only. Avoid ad hoc mobile fixed widths.

## Cycle 10 — behaviour, drafts, assessment integrity and regressions
**Initial: 43 PASS, 7 FLAG, 50 total.**

An independent Node stdin test simulated sessionStorage in memory, then applied 26 distinct criteria to all 83 available topics (2,158 concrete checks, 2,158 PASS) without touching user data or DB, and rendered each reading article between draft checks. Existing 116 five-cycle regressions separately reran successfully. These do not replace authenticated test-browser or real server verification.

| # | Result | Concrete criterion and evidence |
|---:|:---:|---|
| 01 | PASS | Initial practice draft restores original shuffled question order (83/83). |
| 02 | PASS | Partial practice draft preserves index, prior response and selected unsubmitted answer (83/83). |
| 03 | PASS | Same seeded option order after draft restore (83/83). |
| 04 | PASS | Independently rendering TheoryReading between draft operations leaves the stored draft byte-for-byte unchanged (83/83). |
| 05 | PASS | Submitted practice answer and submitted flag survive restoration (83/83). |
| 06 | PASS | Guest initial assessment draft restores the entire shuffled check bank (83/83). |
| 07 | PASS | Synthetic remote initial assessed draft restores same order with answer and feedback stripped from returned Question objects (83/83). |
| 08 | PASS | Restored remote numeric assessment options withheld (83/83; applies where numeric questions exist). |
| 09 | PASS | Guest summary preserves first-attempt result and exact missed skill (83/83). |
| 10 | PASS | Synthetic remote summary preserves first score and next targeted set, with next answer keys stripped (83/83). |
| 11 | PASS | Guest targeted review restores expected practice subset (83/83). |
| 12 | PASS | Synthetic remote targeted review restores actual local practice answer and feedback for teaching (83/83). |
| 13 | PASS | Guest targeted retry restores the exact retry subset (83/83). |
| 14 | PASS | Synthetic remote retry restores subset and strips response answer keys (83/83). |
| 15 | PASS | Guest all-correct responses complete each check and score exact n (83/83). |
| 16 | PASS | Guest one deliberate wrong response identifies exactly that missing skill (83/83). |
| 17 | PASS | Targeted review and retry each use matching selected skill (83/83). |
| 18 | PASS | All question IDs are distinct across practice/check/retry within every lesson (83/83). |
| 19 | PASS | Empty answers never complete a nonempty check (83/83). |
| 20 | PASS | Premature recorded answer at index 0 while unsubmitted is rejected (83/83). |
| 21 | PASS | Submitted draft without corresponding recorded answer rejected (83/83). |
| 22 | PASS | Out-of-range draft index rejected (83/83). |
| 23 | PASS | Duplicate question IDs in draft rejected (83/83). |
| 24 | PASS | Tampered persisted practice answer/feedback restored from canonical bank (83/83). |
| 25 | PASS | Valid bank-versioned guest completion serialization/restore round-trip (83/83). |
| 26 | PASS | Stale completion version 999 rejected (83/83). |
| 27 | PASS | Storage namespace includes session id, subject/module key, remote boolean and bank draft version; LearningPaths remounts on session/remote change. Source inspection. |
| 28 | PASS | New Preview feature gate requires Vercel Preview env + exact dot/learning-path-v2 branch by default; LegacyLearningPathPage retained when flags off. |
| 29 | PASS | Existing Preview Supabase config requires configured URL/key and exact allowed test URL; compares both string and hostname against production host and returns null on mismatch. Static code only. |
| 30 | PASS | API GET/POST verify enabled feature, validate Supabase auth.getUser() before RPC; unauthenticated returns 401. Static only. |
| 31 | PASS | Successful API progress and assessment responses carry Cache-Control no-store header; feature and standard explicit errors too. |
| 32 | PASS | SQL schema enables RLS on dedicated lessons, progress, attempts and revokes direct table access from public/anon/authenticated. No DB queried. |
| 33 | PASS | SQL entry points require authenticated EXECUTE grants, security definer fixed search_path and auth.uid() guard. |
| 34 | PASS | SQL submit attempt lookup includes id and user_id=uid FOR UPDATE; progress read scoped to user and active bank versions. |
| 35 | PASS | SQL last_response + previous-round match provides idempotent retry for last successful submit. Actual server untouched. |
| 36 | PASS | SQL expects exact complete answer count, validates each option/number type and format before grading; server computes progress from stored bank, not client first-score. |
| 37 | PASS | Git diff 5de25e8..205ca20 changes only reader files, page/player, docs and reader verifier; no bank version, SQL seed, question banks or server route change. |
| 38 | PASS | In readOnly route, article plus Back/Start controls, no onPassed/save route; reading/self-check cannot mark completed. |
| 39 | PASS | A resumable readOnly view calculates same draftKey and reads draft; 'Turpināt nepabeigto tēmu' mounts LessonPlayer whose phase/answers prioritise draft over preparedPractice. |
| 40 | PASS | No-draft readOnly start initialises preparedPractice, *not* check phase; guided default opens theory then practice. |
| 41 | PASS | Contextual theory disclosure shown only practice/review/summary/done; never rendered in currently active check/retry panel. |
| 42 | FLAG | Cross-view assessment isolation is low-stakes, not a closed-book exam: can leave check/retry to list, use Lasīt teoriju, resume same question. This is consistent with user free choice; clarify 'patstāvīga pašpārbaude' / 'atbildes neskaidro līdz iesniegšanai', not secure closed-book; do not lock reading. |
| 43 | PASS | On-screen immediate feedback/answer only if submitted AND isTraining; check/retry feedback withheld until summary. |
| 44 | PASS | Both guest and remote done/onPassed dispatched only after all skills pass (guest no missed, remote server passed); original first score remains distinct. |
| 45 | FLAG | Restart button immediately resets and draft effect removes stored draft; no confirmation even after many answers. Add small inline confirmation or two-button dialog with cancellation, preserving completed status. |
| 46 | FLAG | Account progressLoading/progressError early return blocks even local 83 article reader during API outage. Prefer nonblocking banner with Retry and permit static reading; defer scored account workflow until progress available (no forced guest switch). |
| 47 | FLAG | Normalized self-check prompt matches actual graded check once: history:instruments self-check equals check c6 'Kāds instruments ir kokle?'. Replace with distinct transfer example ('Kurā stīgu instrumentu grupā ietilpst arfa un kokle, un kas šai grupai raksturīgs?'). Educational concepts remain same; exact graded prompt should not be given verbatim. |
| 48 | FLAG | API response typing is compile-time only; malformed/partial RemoteStart or Result can partly mutate attemptId/round before questions.map throws, invalidating a later practice draft. Validate fields/question-array first, then commit state atomically; conditional robustness, not observed live. |
| 49 | FLAG | Account attempt expires after 90 minutes on server, but readDraft has no expiry timestamp and reader's resume CTA may still label it resumable long after reading. Teach user that server attempt may expire, or use expiry-aware client metadata and clear/restart only on explicit expiry. No actual account login tested. |
| 50 | FLAG | Low-stakes only: LessonPlayer/page import all local lesson banks in client bundle; remote response stripping prevents visible UI key display but not determined inspection of JS/guest banks. Avoid claims of exam/security proof; server scoring still protects integrity of normal recorded workflow. |

### Cycle 10 implementation suggestions
Keep intentional freely available reading, no hard exam locks; use honest self-assessment wording. If adding confirmation use accessible dialog/inline cancel and preserve current draft until explicit restart. Separate static article access from remote progress outages without silently writing guest results into account. Validate remote response before committing several correlated state setters; use functional updater for completed-topic merges. Server expiry handling and separation of public practice from secure assessments are optional future work if real closed-book testing ever becomes a product requirement. No database or production modifications needed for this audit.

## Baseline total
82 PASS, 18 FLAG across 100 unique criteria (cycle 09: 39/50, cycle 10: 43/50). These flags include implementation improvements and explicitly conditional/low-stakes concerns, not a claim of 18 unique functional bugs. The independent all-topic 2,158 scenarios and existing 116 regression assertions are supplemental, not added to the 100 baseline count.

## Post-fix recheck (current working tree before commit)

Rechecked all 18 flags against current product source and static-render/synthetic tests. `verify-learning-path-reading.ts` passed for all 83 articles (13,057 words, 199 sections, 39 tables, 6 rhythm diagrams, 1 staff diagram, 10 keyboard diagrams, 1 duration legend, 83 self-checks). `verify-learning-path-reading-remote.ts` passed: 332 valid synthetic responses, 1,328 malformed responses rejected and baseline original bank SHA-256 unchanged (`fe7c6981bdc68126754b3cb40376df50fead6d487397a6357c29f48a0dbe6174`). `verify-learning-path-five-cycles.ts` passed all 116 assertions. Independent SSR inspected every article for `lang=lv`, new-tab note, open/closed label classes and dark accent (415/415 assertions); independently normalised each self-check against all practice/check/retry prompts and found 0 exact matches. No real account, production, Supabase, physical screen reader or shared browser touched by this auditor.

| Criterion | Recheck | Evidence / known remaining scope |
|---|---|---|
| 09.31 | PASS | `TheoryReading` explicitly announces “Saites atveras jaunā cilnē.” before external link list; SSR across all 83 confirms note. |
| 09.32 | PASS (static contrast) | Labels, section numerals, icons, source links, self-check and reference summary override dark primary to Tailwind violet-300 (OKLCH 81.1% .111 293.571); calculated approximate sRGB dark card contrast ~10.7:1 before gamut mapping, well above baseline 3.2:1. Contrast theme is mutually exclusive with dark (`lib/theme.ts`), preserving yellow. Not a whole-application contrast certification. |
| 09.39 | PASS | Topic reader and start/resume/repeat buttons include topic title in aria-label; subject entry disambiguated likewise. |
| 09.40 | PASS | Both course progress views carry accessible subject-specific names; question progress carries count in accessible name. |
| 09.41 | PASS (static, live focus pending) | All path h1 focus targets have tabindex=-1; page effect on subjectId/selected/readOnly transitions scrolls and focuses h1; player phase effect focuses h1/current question. At entry both nested and parent effects can target different elements, so parent h1 may win over prompt. |
| 09.44 | PASS (static, live position pending) | Player effect runs on phase,index,cycle; resets main scroll and focuses tabindex=-1 prompt. `preventScroll:true` may leave a prompt below fold after top-scroll in a short viewport; independently recommend browser verification and scrollIntoView nearest if needed. |
| 09.45 | PASS | Phase chips include exactly one current phase via aria-current=step and noncolor font-semibold cue. |
| 09.46 | PASS | Latvian lang set on each page wrapper, player, article and fallback. All 83 article SSR assertions confirm. |
| 09.47 | PASS (static) | Native details group with mutually toggled “Parādīt atbildi”/“Paslēpt atbildi” labels; group-open rotate indicator. SSR confirms both text and group-open class, live toggle pending. |
| 09.48 | PASS (static) | Read-only route calls tapPatternsForLesson and conditionally renders LearningPathTapPractice, as guided theory already does. |
| 09.50 | PASS (static responsive fix) | Retry CTA uses min-h-11 h-auto max-w-full whitespace-normal text-left and shrink-0 icon. Actual 320px rendering remains for browser test. |
| 10.42 | PASS (design response) | Active scored check says “Patstāvīga zināšanu pārbaude” and openly describes self-check, deferred feedback and permitted theory access. Free navigation intentionally retained. |
| 10.45 | PASS (static) | Restart opens confirmation, with initial cancel focus, explicit loss explanation, cancel restores focus and does not mutate draft, confirm resets transient state only. Buttons disabled during pending submission; completed status not cleared. |
| 10.46 | PASS (static) | Global blocking early return removed; account notice allows reader, retry progress load, disables start/resume while progress unknown, and uses unknown count rather than false zero. Actual failed authenticated GET not exercised. |
| 10.47 | PASS | `history:instruments` transfer self-check now asks about arfa and kokle as a group and shared property; no exact normalised prompt match with any bank phase across all 83 topics. |
| 10.48 | PASS (synthetic) | Unknown response completely validated before phase/attempt/round setters; 332 accepted and 1,328 malformed rejected. Source compared to SQL public-question, missing-question, retry/first-score semantics; hash confirms canonical bank unchanged. Synthetic, not live API. |
| 10.49 | PASS (design response) | Reader resume note explains 90-minute account check expiry and explicit restart if server indicates. Actual submit route already returns corresponding 409 explanation; SQL renews after submit. No automatic expiry timestamp added. |
| 10.50 | PASS (honest low-stakes design, retained limitation) | Client bank remains inspectable by design, but UI no longer implies secure closed-book exam. Server grading still authoritative and unchanged. Not appropriate for high-stakes exams without separate protected bank. |

Recheck conclusion: 18/18 baseline criteria addressed at source/design or synthetic-test level; cycle 09 50/50 and cycle 10 50/50 under those stated criteria. No claim that all live/browser interactions have been tested. Focus visibility/ownership and actual narrow CTA fit explicitly queued for browser validation by parent; high-stakes examination isolation intentionally out of scope. Retained low-stakes limitation is not a security guarantee.
