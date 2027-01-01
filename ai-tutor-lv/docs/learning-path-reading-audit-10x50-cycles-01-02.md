# Maestro mācību teorijas pārbaude — 1. un 2. cikls (01.01.2027)

Atzars: `dot/learning-path-v2`; sākotnēji pārbaudītais commits: `205ca20d3ed883ca155c13ec6397a68f92c5d56f`. Pārbaudīti jaunie `lib/learning-path-reading*.json`, `lib/learning-path-reading.ts` un atbilstošie mācību jautājumi. Aprēķini neatkarīgi salīdzināti ar pakāpēm un pustoņiem, teksta skaidrojumi — arī ar uzdevumiem. PASS = pārbaudītā īpašība korekta; FLAG = konkrēts precizējums vai papildinājums, ne vienmēr faktu kļūda. Šis ir sākotnējais rezultāts, ne pēclabojumu pārbaude.

## 1. cikls — pamatteorija un vidējās grūtības (42 PASS, 8 FLAG)

01. PASS | theory:notes — natural names Do/Re/Mi/Fa/Sol/La/Si
02. PASS | theory:notes — descending reverse Do–Si–La–Sol–Fa–Mi–Re–Do
03. PASS | theory:notes — Re→Fa, Sol→Mi two steps
04. PASS | theory:notes — La self-check Si→Do
05. PASS | theory:letter-names — Latvian H/B vs English B/B♭
06. PASS | theory:letter-names — CEG/HDF/FAC mapping
07. PASS | theory:staff — staff five lines, four spaces
08. PASS | theory:staff — G clef second line
09. PASS | theory:staff — staff table all 9 positions E4..F5
10. PASS | theory:staff — ledger Do4 below staff
11. FLAG | `theory:staff` — pamattekstā neierādīts nosaukums “Sol atslēga”; atkārtojumā tas tiek prasīts. Rakstīt “Vijoles jeb Sol atslēga”.
12. PASS | theory:duration — base durations 4,2,1,.5,.25
13. PASS | theory:duration — all dot table values 3,1.5,.75
14. PASS | theory:duration — tie same pitch/no reattack
15. PASS | theory:duration — whole-measure rest exception text
16. PASS | theory:duration — example 2+1=3/1+.5=1.5
17. FLAG | `theory:duration` — minētas galviņas, kātiņi, karodziņi, bet nav paskaidrojuma, kā pazīt katru ilgumu; ilustrācijā nav veselās, astotdaļnotis un sešpadsmitdaļnotis. Pievienot: “Veselai notij ir tukša galviņa bez kātiņa, pusnotij tukša galviņa ar kātiņu, ceturtdaļnotij aizkrāsota galviņa ar kātiņu. Astotdaļnotij ir viens karodziņš (vai viena savienojošā svītra), sešpadsmitdaļnotij divi.”
18. PASS | theory:alterations — semitone pairs Mi–Fa and Si–Do
19. PASS | theory:alterations — ordinary ♯♭♮ effects
20. FLAG | `theory:alterations` — nav dubultdiēza/dubultbemola skaidrojuma, lai gan minoru rakstīšanā izmanto. Pievienot: “Dubultdiēzs paaugstina skaņu par diviem pustoņiem, dubultbemols pazemina par diviem; bekars atceļ alterāciju.”
21. PASS | theory:alterations — key signature scope all octaves vs local sign octave/measure
22. PASS | theory:alterations — tie crossbar pitch retained
23. PASS | theory:alterations — G-major natural sign example
24. PASS | theory:meter — meter numerator/denominator units
25. PASS | theory:meter — pickup exception
26. PASS | theory:meter — 3/4 full-bar 2+.5+.5
27. PASS | theory:meter — missing quarter note self-check 4−3=1
28. FLAG | `readingTables["solfedzo:compound-meter"]` — virsraksts “Vienāds ilgums, atšķirīgs grupējums” attiecināts arī uz 3/8, kas ir uz pusi īsāks. Aizstāt ar “Astotdaļnošu ilgumu grupējumi dažādos taktsmēros”; tikai 6/8 un 3/4 kopējais ilgums ir vienāds.
29. PASS | theory:major — major 2,2,1,2,2,2,1
30. PASS | theory:major — D major two sharps/stable D–F♯–A
31. PASS | theory:major — all 4 major table gammas and I/III/V notes
32. FLAG | `theory:major` — “Tonika I, III un V” terminoloģiski neskaidrs. “Tonika ir I pakāpe. I, III un V ir noturīgas un veido tonikas trijskani; II, IV, VI un VII ir nenoturīgas.”
33. PASS | theory:minor — natural minor 2,1,2,2,1,2,2
34. PASS | theory:minor — harmonic minor VII creates 3 semitone VI–VII
35. PASS | theory:minor — melodic minor classical ascending ↑VI/VII descending natural
36. PASS | theory:minor — D minor alteration examples B♭/C♯ and B♮/C♯
37. FLAG | `majorMinor` tabulas kolonnas virsraksts “Skaņu rinda augšup” maldinošs, jo viena rinda ir lejup. Aizstāt ar “Skaņu secība”.
38. PASS | theory:minor — E harmonic minor Re♯
39. PASS | theory:interval — generic interval counts include both ends
40. PASS | theory:interval — all interval table semitone values 0–12
41. PASS | theory:interval — Re–Fa♯ vs Re–Sol♭ both 4 semitones, l3/pm4
42. FLAG | `theory:interval` — pamatvērtības ir, bet izmainīto kvalitāšu ģenerēšanas paņēmiens nav pietiekami izskaidrots. “Mazais ir par pustoni šaurāks nekā lielais; palielinātais par pustoni platāks nekā lielais vai tīrais; pamazinātais par pustoni šaurāks nekā mazais vai tīrais. Uz klaviatūras skaiti attālumus starp blakus taustiņiem, nevis pašus taustiņus.”
43. PASS | theory:interval — Mi4–Do5 m6 = 8
44. PASS | theory:key-signatures — both accidental orders
45. PASS | theory:key-signatures — same-name vs relative tonalities
46. FLAG | `readingTables["theory:key-signatures"]` — tabula apstājas pie 3 zīmēm, bet atkārtojums prasa 4. Pievienot “Mi / do♯ | Fa♯ Do♯ Sol♯ Re♯” un “La♭ / fa | Si♭ Mi♭ La♭ Re♭”.
47. PASS | theory:triad — all 4 triad structures 0–4–7,0–3–7,0–3–6,0–4–8
48. PASS | theory:triad — Fa–La♭–Do♭ both m3
49. PASS | theory:triad — inversion bass F major and Sol M64 example
50. PASS | theory: notes/staff/interval — enharmonic notes and octave naming consistent

## 2. cikls — augstākā līmeņa teorija, harmonija, forma, instrumentācija (35 PASS, 15 FLAG)

01. PASS | theory:compound-intervals — compound formulas 13/14/15/16
02. FLAG | `theory:compound-intervals` — “Kvalitātei pieskaita 12 pustoņus” ir nepareizi formulēts. “Pustoņu skaitam pieskaita 12, bet kvalitāte nemainās.”
03. PASS | theory:compound-intervals — Do4–Fa♭5 pm11=16 vs l10=16
04. PASS | theory:compound-intervals — simple inversion numbers add to 9, quality reciprocal
05. PASS | theory:modes — seven modes, formulas + white-key centres correct
06. PASS | theory:extended-harmony — 8 seventh table formulas, root-based intervals
07. PASS | theory:extended-harmony — C major nonakord C4–D5 14, half-dim C–E♭–G♭–B♭ 10
08. PASS | theory:rhythm-complex — 3:2 timing grid 1,3,5 vs 1,4
09. FLAG | `theory:rhythm-complex` — atkārtojumā ir 8/8 3+3+2, bet piemērs nav teorijā. Pievienot “8/8 var grupēt 3+3+2: akcenti uz 1., 4. un 7. astotdaļu; kopā četras ceturtdaļnotis.”
10. FLAG | `theory:forms-terms` — uzdevums prasa subito piano, bet teorijā termins nav. “Subito piano (sub. p) nozīmē pēkšņi klusi, nevis pakāpenisku klusāku skanējumu.”
11. FLAG | `theory:final` papildu atgādne “bemoli pretēji” uzreiz pēc diēzu simboliem var maldināt. Skaidri uzskaitīt “Si♭, Mi♭, La♭, Re♭, Sol♭, Do♭, Fa♭”.
12. PASS | theory:advanced-keys — all circle keys both signs 0–7
13. PASS | theory:advanced-keys — last sharp and penultimate flat rules
14. PASS | theory:advanced-keys — E major/c♯ minor and E♭/c minor examples
15. PASS | theory:interval-resolutions — harmonic minor pl2/pm7 pure fourth/fifth resolutions
16. PASS | theory:interval-resolutions — pl5/pm4 l6/m3, A minor example C–G♯→C–A
17. FLAG | `theory:interval-resolutions` — harmoniskais un melodiskais mažors un to raksturīgie intervāli nav apskatīti; LNKC skolēnu materiālā tie ir. Pievienot atbilstošu augstāka līmeņa papildinājumu: harmoniskajā mažorā VI pazemināta; melodiskajā mažorā klasiskajā skolas pierakstā augšup dabiskais, lejup pazemināta VII un VI. Do harmoniskajā mažorā La♭–Si (pl2)→Sol–Do (t4), Si–La♭ (pm7)→Do–Sol (t5), La♭–Mi (pl5)→Sol–Mi (l6), Mi–La♭ (pm4)→Mi–Sol (m3).
18. PASS | theory:functions — T/S/D in C major and A harmonic minor and D minor example
19. PASS | theory:seventh — D7 0–4–7–10, V–VII–II–IV
20. PASS | theory:seventh — all D7 inversion table entries and D2 → T63
21. FLAG | `harmony:sevenths` — D7→T stingrās četrbalsības pilnā/nepilnā akorda izvēle nav izskaidrota. Pievienot: “Pilns D7 pamatveidā, ja VII→I, IV→III, II→I un bass V→I, atrisinās nepilnā T/t (bez kvintas, trīskāršojot pamatskaņu). Nepilns D7 bez kvintas, divkāršojot pamatskaņu, var atrisināties pilnā tonikas trijskanī.”
22. PASS | theory:leading-seventh — VII7 Sol major F♯–A–C–E=10 vs g harmonic minor F♯–A–C–E♭=9
23. PASS | harmony:satb — SATB spacing distinction upper pairs<=octave, bass–tenor may larger
24. PASS | harmony:satb — SATB example Do3–Sol3–Mi4–Do5: 9/8 semitone upper intervals
25. FLAG | `harmony:satb` — iztrūkst vienvirziena (līdzīgas) un paralēlās kustības nošķīrums; paralēlajā kustībā vispārīgais intervāla lielums saglabājas, kvalitāte var mainīties (piem., m3→l3). Jānosauc abi.
26. FLAG | `harmony:satb` — aizliegto paralēļu aprakstā tikai t5/t8. Pievienot tīrās prīmas un oktāvu saliktos ekvivalentus, t.sk. t12.
27. PASS | harmony:triad-connections — T–D worked voicing common G and stepwise upper motion, no parallel fifths/octaves in indicated voices
28. PASS | harmony:cadence — authentic/plagal/half and perfect authentic distinctions
29. PASS | harmony:cadence — K64 E♭ with B♭ bass: Eb→D 4→3 and G→F 6→5
30. PASS | harmony:sevenths — SII7 composition/quality and four inversions from extra
31. PASS | harmony:secondary-dominants — DD53/DD7 V/V V7/V Fa major example
32. PASS | harmony:modulation — modulation pivot Am in C and G major plus confirmation
33. FLAG | `harmony:chromatic` — precizēt diatonisko funkcionalitāti minorā. Paaugstinātās VI un VII pakāpes parastajā minora teorijā var būt tonālas; mažora dominante ir ierasta. Alterācijas klātbūtne pati par sevi nenozīmē hromatisku harmoniju/modulāciju.
34. FLAG | `harmony:chromatic` — pazeminātā VI relatīvi pret viennosaukuma mažoru minorā bieži jau ietilpst atslēgas zīmēs; tā tuvojas V no augšas, paaugstinātā IV no apakšas, pa pustonim.
35. FLAG | `harmony:chromatic` — palielinātās sekstas veidi minēti, bet nav izskaidroti. Do tonalitātes piemēri: itāļu La♭–Do–Fa♯, franču La♭–Do–Re–Fa♯, vācu La♭–Do–Mi♭–Fa♯.
36. FLAG | `harmony:chromatic` — N6 papildināt ar parasto četrbalsīgo divkāršojumu (bass jeb akorda terca), pazeminātajai II ir lejupejoša tieksme.
37. PASS | harmony:chromatic — N6 examples D♭–F–A♭ in C, E♭–G–B♭ in D minor
38. PASS | harmony:period-analysis / form:period — period hierarchy/4+4 vs 4+6 supplemental
39. FLAG | `harmony:period-analysis` — darba secībā tieši uzsvērt: dotā soprāna/basa augstumus un ilgumus saglabā nemainītus, katras pilnas takts ilgumu pārbauda katrā balsī.
40. PASS | form:small — small form rounded binary vs ternary and hierarchy
41. PASS | form:rondo-variations — rondo, variations and basso ostinato distinctions
42. PASS | form:sonata — sonata exposition/development/reprise, minor relative major vs parallel naming
43. FLAG | `form:analysis-summary` — uzdevumā jāatšķir simfonija un forma, bet teorijā nav tiešas definīcijas. “Simfonija ir orķestra skaņdarba žanrs, klasiskajā tradīcijā bieži vairāku daļu cikls, kurā var lietot dažādas formas.”
44. PASS | instrumentation:families-score — families/classification/typical score order including metal flute and guitar
45. PASS | instrumentation:transposition — B♭ and A offsets −2/−3, Do4→B♭3/A3 and B♭ trumpet Re4→Do4
46. PASS | instrumentation:transposition — F horn and English horn −7, Do4→Fa3
47. PASS | instrumentation:transposition — E♭ alto sax −9, Do4→Mi♭3/Do5→Mi♭4
48. PASS | instrumentation:transposition — piccolo +12 / bass −12 table
49. PASS | instrumentation:technique — technique arco, pizzicato, con/senza sordino, timpani pitch and playable registers
50. FLAG | `instrumentation:arrangement` — lomu nosaukumi ir, bet papildu definīcijas palīdz atkārtojumam. “Bass veido harmonijas un ritma pamatu; pavadījums balsta melodiju harmoniski vai ritmiski. Vienas līnijas divkāršojums pats par sevi neveido polifoniju.”

## Izmantotie avoti (faktu un terminoloģijas pārbaude)
- Latvijas Nacionālais kultūras centrs, [mūzikas mācību priekšmetu programmas un vadlīnijas](https://www.lnkc.gov.lv/lv/muzikas-macibu-prieksmetu-programmas-un-vadlinijas); [skaņkārtu materiāls, 5. lpp.](https://www.lnkc.gov.lv/lv/media/20897/download?attachment=#page=5).
- University of Puget Sound, Music Theory for the 21st-Century Classroom: [intervāli](https://musictheory.pugetsound.edu/mt21c/IntervalsIntroduction.html), [taktsmēri](https://musictheory.pugetsound.edu/mt21c/meter.html).
- University of Puget Sound: [V7–I balssvedība](https://musictheory.pugetsound.edu/mt21c/V7toIVoiceLeading.html), [kustības veidi](https://musictheory.pugetsound.edu/mt21c/TypesOfMotion.html), [aizliegtās paralēles](https://musictheory.pugetsound.edu/mt21c/ObjectionableParallels.html).
- University of Puget Sound: [sekundārās dominantes](https://musictheory.pugetsound.edu/mt21c/SecondaryDominants.html), [palielinātās sekstas akordu veidi](https://musictheory.pugetsound.edu/mt21c/TypesOfAugmentedSixthChords.html), [neapoliešu sekstakorda balssvedība](https://musictheory.pugetsound.edu/mt21c/VoiceLeadingNeapolitanChord.html).

**Kopā baseline: 100 atsevišķas pārbaudes, 77 PASS / 23 FLAG.** PASS rindu kritēriji un pierādījumi saglabāti no sākotnējā ziņojuma; FLAG precīzās norādes papildinātas ar labojumu priekšlikumiem. Nekādas izmaiņas produkcijā vai datubāzē šajā auditā netika veiktas.


## Pēclabojumu pārbaude — 23 sākotnēji atzīmētie punkti

Pārbaudīti aktuālie `dot/learning-path-v2` darba kopijas faili pēc satura un komponentu labojumiem; pārbaudīts gan faktiskais JSON/TS saturs, gan tā izmantošana `TheoryReading` komponentā. Atkārtoti pārrēķināti intervālu, ritma un harmonijas piemēri. PASS šeit ir statiska satura un komponentu integrācijas pārbaude; pārlūkā izrenderētas lapas un vizuālais izskats vēl nav pārbaudīti šajā apakšauditā.

### 1. cikls (8/8)

- 1.11 — PASS. `theory:staff[2]` tagad skaidri nosauc “Vijoles jeb Sol atslēga”.
- 1.17 — PASS (statiski). `theory:duration[2]` precīzi raksturo visas piecas notis; `ReadingDurationLegend` satur veselo noti, pusnoti, ceturtdaļnoti, astotdaļnoti un sešpadsmitdaļnoti un atbilstošās piecas pauzes. `TheoryReading.tsx` importē un izsauc leģendu tieši `theory:duration` tēmai. `RhythmNotation.tsx` pilnajai notij nav kātiņa, pusnotij/veselai notij galviņa tukša, astotdaļnotij viens karodziņš, sešpadsmitdaļnotij divi; veselpauzes taisnstūris zem līnijas, puspauzes virs līnijas. Pārlūka fontu/izskata verifikācija vēl jāveic.
- 1.20 — PASS. `theory:alterations[4]` izskaidro dubultdiēzu +2, dubultbemolu −2 un bekara iedarbību arī uz dubulto zīmi.
- 1.28 — PASS. Tabulas virsrakstā vienāds ilgums norādīts tieši 3/4 un 6/8 (3 ceturtdaļnotis); 3/8 ir 1,5 ceturtdaļnotis.
- 1.32 — PASS. `theory:major[4]` I = tonika, I/III/V noturīgas, II/IV/VI/VII nenoturīgas.
- 1.37 — PASS. `majorMinor` tabulas virsraksts “Skaņu secība” attiecas abos virzienos.
- 1.42 — PASS. `theory:interval[4]` izskaidro m/l/pl/pm salīdzinājumu un blakus taustiņu atstarpju skaitīšanu. Atsevišķā tastatūras shēmā Do→Mi = 4 pustoņi, ne 5 taustiņi.
- 1.46 — PASS. Tabula papildināta ar Mi/do♯ (Fa♯ Do♯ Sol♯ Re♯) un La♭/fa (Si♭ Mi♭ La♭ Re♭).

### 2. cikls (15/15)

- 2.02 — PASS. `theory:compound-intervals[2]` pustoņiem +12; kvalitāte nemainās, m9/l9/m10/l10 = 13/14/15/16.
- 2.09 — PASS. `theory:rhythm-complex[2]` un taktsmēru tabulā 8/8 = 3+3+2 (kopā 8 astotdaļas jeb 4 ceturtdaļnotis).
- 2.10 — PASS. Papildsadaļā `theory:forms-terms` skaidri “subito piano – pēkšņi klusi”.
- 2.11 — PASS. `theory:final` atgādnē visi 7 bemolu nosaukumi ar ♭ pareizā secībā.
- 2.17 — PASS. `theory:interval-resolutions` papildu sadaļā harmoniskā mažora VI pazemināta, melodiskā mažora klasiskajā modelī lejup pazemināta VII/VI. Do harmoniskā mažora La♭–Si = 3→5 pustoņi; Si–La♭ = 9→7; La♭–Mi = 8→9; Mi–La♭ = 4→3. Visi nošu raksti un kvalitātes pareizas (pl2→t4, pm7→t5, pl5→l6, pm4→m3).
- 2.21 — PASS. `harmony:sevenths` otrajā papildsadaļā pilns D7 ar V→I, VII→I, II→I, IV→III dod trīskāršu I un III; nepilns bez II ar divkāršu V var dot pilnu T/t. `getReadingGuide` tagad iekļauj abas papildsadaļas nevis tikai pirmo.
- 2.25 — PASS. `harmony:satb[4]` vienvirziena kustība nošķirta no paralēlās, kur saglabā intervāla pakāpju lielumu, bet var mainīt kvalitāti.
- 2.26 — PASS. Turpat papildināts aizliegto paralēļu skaidrojums: t1, t5, t8, t12 un citi oktāvu ekvivalenti.
- 2.33 — PASS. `harmony:chromatic[2]` parastais minora VI/VII paaugstinājums pats par sevi nav sveša hromatiska funkcija; mažora dominante ir ierasta.
- 2.34 — PASS. `harmony:chromatic[4]` izšķir VI pazeminājumu pret viennosaukuma mažoru un dabisko VI minorā; pretējā pustonu kustība uz dominanti.
- 2.35 — PASS. `harmony:chromatic` papildsadaļā pareizie itāļu La♭–Do–Fa♯, franču La♭–Do–Re–Fa♯, vācu La♭–Do–Mi♭–Fa♯ sastāvi; La♭→Sol lejup pustoni, Fa♯→Sol augšup pustoni.
- 2.36 — PASS. Turpat N6 divkāršo akorda tercu basā, Re♭→Do→Si vai Re♭→Si tieši (pamazināta terca, 2 pustoņi lejup).
- 2.39 — PASS. `harmony:period-analysis[4]` norāda nemainīt doto soprānu/basu un skaitīt nošu/paužu ilgumus katrā balsī.
- 2.43 — PASS. `form:analysis-summary` papildsadaļā simfonija definēta kā orķestra mūzikas žanrs, tradicionāli vairāku daļu cikls, ne noteikta forma.
- 2.50 — PASS. `instrumentation:arrangement[2]` bass dod harmonisko un ritmisko pamatu, pavadījums papildina melodiju; divkāršojums atšķirts no patstāvīgas otrās līnijas.

**Atkārtotā pārbaude: 23/23 sākotnēji atzīmētie kritēriji novērsti statiskajos failos (8/8 un 15/15).** Tas neaizstāj visas 100 sākotnējās pārbaudes atkārtošanu jaunajā versijā vai pārlūka/ierīces testus. Šīs pārbaudes ietvaros produktam un datubāzei nekas netika mainīts.
