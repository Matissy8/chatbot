# Maestro learning-path reading audit — cycles 07 and 08
Baseline: `dot/learning-path-v2`, commit `205ca20`. PASS means the stated criterion matched the inspected baseline; FLAG means a specific improvement is warranted, not necessarily a wrong assessment answer. No production changes. Read sources: learning-path-reading-solfege.json, learning-path-reading-theory.json, learning-path-reading-extra.json, learning-path-reading.ts, learning-path-lessons.ts, learning-path-solfege-extra.ts, learning-path-middle.ts, learning-path-high-music.ts, learning-path-rhythm.ts, TheoryReading.tsx, RhythmNotation.tsx.
Independent verification: exported actual question banks via tsx; recalculated MIDI intervals, chord types/inversions, tonal degrees and sequences (204/204 across 13 banks), and durations in sixteenth-note units (33/33 questions, six diagrams). Standard reference: https://musictheory.pugetsound.edu/mt21c/meter.html . No copyrighted melodies or scores fetched.

## Cycle 07: Listening and solfège
40 PASS, 10 FLAG.

01. PASS — Pitch rises: c1 +7, c4 +1 semitones.
02. PASS — Pitch falls: −8 and −1 semitones.
03. PASS — Equal pitch c3 MIDI 60→60.
04. FLAG — pitch example “liela bunga” has indefinite pitch; replace with “zema kā tubas zemā skaņa”.
05. PASS — Pulse counts c1/c2: 4,6.
06. PASS — Regular/irregular onset spacing c3/c4.
07. PASS — Tempo c5: 0.35s versus 0.65s, first faster.
08. PASS — note-repeat pitch question: altered middle note differs.
09. FLAG — note-repeat rhythm bank changes onset distances, not .12s duration: “Vienāda ritma pārbaudē salīdzini sitienu sākuma attālumus; vienādi sitienu skaiti var būt dažādos ritmos.”
10. FLAG — simple-meter: “Šajos uzdevumos pirmo sitienu norāda augstāka skaņa; parastā mūzikā uzsvaru var norādīt arī stiprums vai frāzējums, nevis augstums.”
11. PASS — Step up/down/leap/repeat correspond to bank MIDI.
12. PASS — Natural-note examples avoid ambiguous altered leaps.
13. PASS — Fa→Mi 1, Re→Fa 3 semitones, Sol→Sol same.
14. PASS — Fa major degrees I–V correct.
15. FLAG — scale uses Roman numerals but options Arabic: “I=1, II=2, III=3, IV=4, V=5 (atbilžu pogās cipari ir arābu).”
16. FLAG — scale listening plays full octave: “Uzdevumā vispirms skan pilna mažora gamma līdz augšējai tonikai; pēc pauzes – viena atsevišķa pārbaudāmā skaņa. Skaiti no sākuma tonikas.”
17. PASS — keys-degrees stable I/III/V match all 15.
18. PASS — Tonality established via T–S–D–T before singled pitch.
19. PASS — Sol major VII=Fa♯ etc.
20. PASS — interval-begin distinguishes simultaneous sounds.
21. PASS — Interval beginner 2,3,4,5,7,12 variants align table.
22. PASS — interval-all 0..12 names match all assessed values.
23. PASS — l6+m3=12 and l7=11 correct.
24. PASS — Interval distance invariant under transposition.
25. PASS — Tritone =6 semitones; notation ambiguity explained.
26. PASS — Fa–Si→Mi–Do m6 (8) and Si–Fa→Do–Mi l3 (4).
27. PASS — Opposite-direction widening/narrowing explained correctly.
28. PASS — Major/minor triads 4+3 and 3+4.
29. PASS — Chord/arpeggio distinction in text and bank.
30. PASS — Do–Mi–Sol / Mi–Sol–Do quality same.
31. PASS — 53 root, 63 third, 64 fifth in bass.
32. PASS — Sol–Do–Mi bass P4/M6 (5,9).
33. PASS — La–Do–Fa F major 63.
34. PASS — Dominant type 4+3+3=10.
35. PASS — Fully diminished 3+3+3=9.
36. PASS — All four root/inversion example notes correct.
37. FLAG — seventh: add explicit bass interval patterns in close position: D7=0–4–7–10, D65=0–3–6–8, D43=0–3–5–9, D2=0–2–6–9 (pustoņos).
38. PASS — 8 high-seventh structure rows match 8 audio classes.
39. FLAG — high-sevenths “daļēji pamazināts” vs option “Mazais pamazinātais septakords”: explicitly label synonyms; also “Lielais mažora septakords = mažora trijskanis ar lielu septīmu”, analogous aliases.
40. PASS — Compound intervals 13,14,15,16 semitones.
41. PASS — Descending absolute distances and harmonic cases included.
42. FLAG — high-compound octave convention: “Do4 = pirmās oktāvas Do; Do5 = otrās oktāvas Do; cipars ir starptautiskā oktāvas apzīmējuma numurs.”
43. PASS — Dual sequence 5→3; options enforce both positions.
44. PASS — Triple sequence 4→7→13; third example valid.
45. PASS — Re harmonic minor [0,2,3,5,7,8,11,12].
46. PASS — Same-tonic harmonic minor lowers III/VI versus major.
47. FLAG — high-functions standalone: “Šajos uzdevumos T ir I pakāpes, S IV pakāpes, D V pakāpes trijskanis; basu salīdzini ar toniku.”
48. PASS — Reference tonic excluded from three target chords.
49. FLAG — dictation: “Melodijas uzdevumos pirmā skaņa ir mažora tonika (I): iegaumē to un pēc tās noteic nākamo skaņu pakāpi; I–II–III–II nozīmē 1.–2.–3.–2. pakāpi, ne vienmēr Do–Re–Mi–Re.”
50. PASS — final/high-summary limits claims to skills actually assessed; no full dictation/exam score.

## Cycle 08: Rhythm, notation, meter and diagrams
41 PASS, 9 FLAG. Duration arithmetic in sixteenth-note units unless indicated.

01. PASS — theory:duration diagram 8+4+4=16 (4/4).
02. PASS — theory:meter diagram 8+2+2=12 (3/4).
03. PASS — rhythm-notes diagram 6+2=8 (2/4).
04. PASS — compound-meter diagram 6+4+2=12 (6/8).
05. PASS — rhythm-advanced diagram 2+4+2=8 (2/4).
06. PASS — high-rhythm diagram 1+1+1+1+3+1=8 (2/4).
07. PASS — theory:duration p1 whole=8 eighths.
08. PASS — p2 half=2 quarters.
09. PASS — p3 quarter=2 eighths.
10. PASS — p4 quarter rest+quarter=4 eighths.
11. PASS — p5 dotted quarter=3 eighths.
12. PASS — c1 two halves=8 eighths.
13. PASS — c2 half+quarter=3 quarters.
14. PASS — c3 quarter+eighth=3 eighths.
15. PASS — c4 half rest+eighth=5 eighths.
16. PASS — c5 dotted half=6 eighths.
17. PASS — r1 four quarters=8 eighths.
18. PASS — r2 quarter+half+eighth=3.5 quarters.
19. PASS — r3 eighth+quarter+eighth=4 eighths.
20. PASS — r4 eighth rest+half+eighth=6 eighths.
21. PASS — r5 dotted quarter+eighth=4 eighths.
22. PASS — theory:meter p3 missing eighths=4−2=2.
23. PASS — p4 missing eighths=6−4=2.
24. PASS — p5 missing eighths=8−6=2.
25. PASS — c3 missing eighths=4−(1+1+1)=1.
26. PASS — c4 missing eighths=6−(2+1)=3.
27. PASS — c5 missing eighths=8−(6+1)=1.
28. PASS — r3 missing eighths=4−3=1.
29. PASS — r4 missing eighths=6−(2+3)=1.
30. PASS — r5 missing eighths=8−(2+2+1)=3.
31. PASS — solfedzo:high-rhythm p1=4+2+1+1+4=12.
32. PASS — p2=1+2+1=4.
33. PASS — p3=16−(4+2+1+1)=8.
34. PASS — c1=6+2+1+1+2+2=14.
35. PASS — c2=2+1+1+2=6.
36. PASS — c3=16−(6+2+2)=6.
37. PASS — r1=4+2+1+1+2=10.
38. PASS — r2=1+1+2+4=8.
39. PASS — r3=16−(4+4+1)=7.
40. FLAG — readingTables solfedzo:compound-meter caption “Vienāds ilgums, atšķirīgs grupējums” incorrectly includes 3/8; rename “3/8, 6/8 un 3/4 grupējums”, clarify that only 6/8 and 3/4 have equal notated duration.
41. FLAG — high-rhythm 5/4 omitted despite p5/c5/r5: “5/4 pilnā taktī ir piecas ceturtdaļnotis jeb 20 sešpadsmitdaļnotis. Iespējami grupējumi 2+3 un 3+2.”
42. FLAG — high-rhythm 4/4 completion algorithm: “4/4 = 16 sešpadsmitdaļnotis; no 16 atņem fragmentā jau pierakstīto nošu un paužu vienību summu.”
43. FLAG — rhythm-advanced decode options: 1½ = punktēta ceturtdaļnots, ½=astotdaļnots, ¼=sešpadsmitdaļnots, ⅓ = viena astotdaļnošu trioles skaņa (ceturtdaļnots pulsa vienībās).
44. FLAG — theory:rhythm-complex table omits 5/4 and 8/8 tested c1/r2: add rows 5/4 | 5 ceturtdaļnotis (piem., 2+3); 8/8 | 8 astotdaļnotis (piem., 3+3+2). Polyrhythm examples: “3:2 kopīgajā sešdaļu režģī uzsit pozīcijās 1,3,5 pret 1,4; 4:3 divpadsmitdaļu režģī 1,4,7,10 pret 1,5,9.”
45. FLAG — rhythm-notes goal claims identifying rests by ear, yet listening bank has none: “Pēc dzirdes atpazīsti nošu ilgumus un punktējumu; pauzes atpazīsti pierakstā un izpildījumā.”
46. FLAG — rhythm-notes and rhythm-advanced articulation (.86/.85 nominal length): “Šajos dzirdes piemēros nošu skanējums ir nedaudz atdalīts; īsais atstarpes klusums nav atsevišķa pauze. Ilgumus nosaka pēc pulsa un nošu sākumu attālumiem; pēdējo vērtē ar pulsu un skanējumu.”
47. FLAG — 6/8 diagram note grouping caption should mark “3 | (2+1) = 6 astotdaļas: divi galvenie pulsa sitieni pa trim.”
48. PASS — Staff coordinates y88..24 by 8 px, five staff lines every 16 px and labels E F G A B C D E F.
49. PASS — Renderer statically supports all 11 bank notation tokens; whole/half note heads open, flags/stems/dots/rests branches, last flag x+27 inside SVG.
50. FLAG — Dictation pitfall repeats “reizē reizē”; delete one instance.

Combined: 100 checks; 81 PASS, 19 FLAG. Baseline numerical/music answers tested independently were correct; flagged cases focus on teaching precision, content coverage, captions and wording. Static source verification is not a physical audio/physical touchscreen test.


## Recheck of baseline flags (working copy after content fixes)

Source verified directly by reading current JSON: learning-path-reading-solfege.json and learning-path-reading-extra.json, learning-path-reading-theory.json; checked updated readingTables and readingRhythms in learning-path-reading.ts. The supplemental sections are now returned by getReadingGuide via paired entries.

- 07.04 RESOLVED: pitch uses “tubas dziļais tonis” instead of a large drum.
- 07.09 RESOLVED: note-repeat explains onset time distances, equal hit counts with different rhythms, and comparison based on the requested feature.
- 07.10 RESOLVED: simple-meter distinguishes higher pitch as the bank's start marker from natural dynamic/articulation/phrasing accents.
- 07.15 RESOLVED: scale has explicit Arabic/Roman correspondences beside Do–Sol (1/I through 5/V).
- 07.16 RESOLVED: scale explicitly describes full major scale to the upper tonic, pause, target single note, counting from the starting tonic.
- 07.37 RESOLVED: seventh includes cumulative semitone patterns 0–4–7–10, 0–3–6–8, 0–3–5–9, 0–2–6–9, independently verified from adjacent intervals 4+3+3, 3+3+2, 3+2+4, 2+4+3.
- 07.39 RESOLVED: high-sevenths explicitly identifies daļēji pamazinātais with Mazais pamazinātais and names major/minor seventh combinations.
- 07.42 RESOLVED: high-compound explicitly maps Do4/Do5 to first/second octave.
- 07.47 RESOLVED: high-functions states T=I, S=IV and D=V; additionally specifies root-position exercises, bass distances 5 and 7 semitones, and context for inversions.
- 07.49 PARTIAL: supplemental dictation section now gives correct Do–Fa–Re–Mi → I–IV–II–III example and degree method. The introductory “Kad pirmā skaņa ir mažora tonika” is conditional rather than explicitly specifying that the bank's melody examples begin on the major tonic. Asked root to tighten this and clarify scale-relative degrees.
- 08.40 RESOLVED: compound-meter table caption explicitly limits equal duration to 3/4 and 6/8.
- 08.41 RESOLVED: high-rhythm now explains 5/4 = 20 sixteenths, possible 2+3 or 3+2.
- 08.42 RESOLVED: high-rhythm now explains missing value as 16 minus notes/rests; worked example 16−11=5.
- 08.43 RESOLVED: rhythm-advanced now decodes ½, ¼, ⅓, 1½, ¾ relative to a quarter note.
- 08.44 RESOLVED: theory:rhythm-complex includes 5/4 and 8/8 in both article and meter table; 4:3 polyrhythm added with correct position indices. Small optional consistency edit requested: describe 3:2 indices as positions rather than beats, matching 4:3.
- 08.45 RESOLVED: rhythm-notes goal separates listening to notes from reading/performing rests.
- 08.46 RESOLVED: rhythm-notes now explicitly flags short articulation gaps rather than rests, explains pulse/onset distance and last note; rhythm-advanced likewise states gap is not necessarily written rest and directs learner to pulse.
- 08.47 RESOLVED: 6/8 diagram caption now “3 | (2+1) = 6 astotdaļnošu vērtības: divi galvenie pulsa sitieni pa trim.”
- 08.50 RESOLVED: dictation has a single “reizē” in the pitfall.

At this recheck: 18 resolved, 1 partially resolved (07.49 wording). Numerical correctness and baseline findings unchanged. Await final precision edit verification.


## Final residual recheck

Current working-copy JSON verified directly after final wording fixes:

- 07.49 RESOLVED: supplemental section now explicitly begins “Šajos melodijas izvēles uzdevumos pirmā skaņa ir mažora tonika (I): salīdzini katru nākamo skaņu ar to. Pakāpes citā tonalitātē nav vienmēr konkrēti Do–Re–Mi.” This removes the conditional ambiguity and distinguishes degree from pitch names; correct worked example retained.
- 08.44 CONFIRMED: both polyrhythm patterns now use subdivision positions, not pulse beats: 3:2 starts at 1,3,5 versus 1,4 on six subdivisions; 4:3 at 1,4,7,10 versus 1,5,9 on twelve. Counts and spacings correct; required meter rows remain.
- 07.37 CONFIRMED: the seventh-chord text now correctly says “Ciešā salikumā blakus skaņu attālumi” instead of restricting inversions to root position; all four semitone patterns remain correct.

Final outcome: 19/19 baseline flags resolved after rechecks, 0 remaining within the original flagged scope. The 100 criteria were audited against baseline, with the corrected flagged items separately rechecked. This is not a claim of exhaustive new UI or physical audio testing.
