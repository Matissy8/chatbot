# Lasāmās teorijas audits — 10 × 50, cikli 5–6

Sākotnējā versija: `205ca20` (tikai `dot/learning-path-v2`). Izpildītas 100 atšķirīgas, konkrētas pedagoģiskās pārbaudes. PASS nozīmē, ka konkrētais kritērijs izpildās; FLAG var būt satura iztrūkums, vecuma līmenim pielāgojams formulējums vai paplašināšanas iespēja, ne obligāti faktu kļūda. Salīdzinātas lasīšanas lapas un konkrētās prakses, pārbaudes un kļūdu atkārtošanas jautājumu kopas; pārlūka un DB izmaiņas netika veiktas. Šis ir sākotnējs audits, labojumu pārbaužu rezultāti jāpievieno pēc faktiskās atkārtotās pārbaudes.

Kopsumma: **55/100 PASS, 45/100 FLAG**. Visi ieteikumi ir atšķirīgi kritēriji (dažiem var būt kopīgs labojums).

## Cikls 5: Sagatavošanas klase–8. klase: vecumatbilstība, definīcijas un skaidri piemēri

Sākotnēji 27/50 PASS, 23/50 FLAG.

1. **PASS** — `solfedzo:pitch` — Augsts/zems. Svilpes un bungas piemērs un roku kustība ir vecumam atbilstoša.
2. **PASS** — `solfedzo:pitch` — Augstums pret skaļumu. Teksts skaidri saka, ka skaļuma maiņa neizmaina augstumu.
3. **PASS** — `solfedzo:pulse` — Pulsa skaitīšana. 1–4 soļu piemērs ir konkrēta darbība, kas sagatavo sitienu skaitīšanu.
4. **PASS** — `solfedzo:pulse` — Temps pret ritmu. Vienmērīgi soļi un atšķirīgs plaukšķu ritms novērš tempa sajaukšanu ar ritma sarežģītību.
5. **FLAG** — `solfedzo:note-repeat` — Pazīmju atšķiršana. Bankā jautā atsevišķi par skaņu augstumu secību un ritma secību, bet lasāmajā teorijā jebkāda ilguma vai skaņas maiņa vienmēr apzīmē visu grupu kā atšķirīgu. Pievienot: “Ja jautā tikai par skaņu augstumu, salīdzini nošu augstumus un secību; ja par ritmu, salīdzini skaņu ilgumus.”
6. **FLAG** — `solfedzo:note-repeat` — Vecumam piemērots ritmisks piemērs. Ir tikai konkrēts skaņu augstumu piemērs, lai gan pārbauda arī ritma atmiņu. Pievienot: “Izplaukšķini īss–īss–garš un pēc tam īss–garš–īss. Tie nav vienādi, lai gan abos ir trīs sitieni.”
7. **PASS** — `solfedzo:simple-meter` — Divu, trīs, četru skaitīšana. Visas trīs vienības 2/4, 3/4 un 4/4 ir konkrēti izskaitītas.
8. **PASS** — `solfedzo:simple-meter` — Uzdevuma konvencija. Augstākā skaņa kā akcents ir norādīta tieši šim klausīšanās piemēram; netiek vispārināta visai mūzikai.
9. **FLAG** — `solfedzo:step-leap` — 1. klases jēdzieni. Diatoniskā kustība un alterācijas nav vēl paskaidrotas. Vienkāršot: “Solis ir pāreja uz blakus skaņu gammā, piemēram, Do→Re. Lēciens pārlec vismaz vienu gammas skaņu, piemēram, Do→Mi.” Precizēt, ka šie piemēri lieto tikai pamatskaņas Do, Re, Mi, Fa, Sol, La, Si.
10. **PASS** — `solfedzo:step-leap` — Kritums un atkārtojums. Fa–Mi un Sol–Sol piemēri atšķir lejupvērstu soli un vienādu augstumu.
11. **FLAG** — `solfedzo:scale` — Gammas jēdziens 2. klasē. Tonika definēta, gamma ne. Ievietot: “Gamma ir skaņkārtas skaņu rinda secīgi no tonikas līdz nākamajai tāda paša nosaukuma skaņai oktāvu augstāk.”
12. **FLAG** — `solfedzo:scale` — Skaitļu saprašana. Teksts lieto I–V, uzdevumu atbildes 1–5. Ievietot: “Do mažorā pirmās pakāpes ir Do (1/I), Re (2/II), Mi (3/III), Fa (4/IV), Sol (5/V).”
13. **PASS** — `solfedzo:rhythm-notes` — Ilguma attiecības. Ceturtdaļa, astotdaļa un pusnots izskaidrotas attiecībā pret vienu pulsu.
14. **PASS** — `solfedzo:rhythm-notes` — Pauzes. Pauzes izteikti saglabā savu laika vērtību.
15. **PASS** — `solfedzo:interval-begin` — Skanējuma veidi. Melodisks un harmonisks intervāls nošķirts ar secīgu vai vienlaicīgu skanējumu.
16. **FLAG** — `solfedzo:interval-begin` — 3. klases valoda. Pitfall izmanto neizskaidrotu vārdu enharmoniskais. Aizstāt ar: “Vienādu dzirdētu attālumu reizēm iespējams pierakstīt ar dažādiem nošu nosaukumiem. Sākumā atrodi prasīto intervālu pēc skanējuma, bet precīzam pierakstam skaties notīs.”
17. **PASS** — `solfedzo:interval-begin` — Vērtību atgādne. Tabula sniedz visus sešus šīs pārbaudes intervālu nosaukumus un attālumus.
18. **FLAG** — `solfedzo:keys-degrees` — Priekšzināšanas. 3. klasē solfedžo trijskanis lietots pirms solfedžo trijskaņu tēmas. Skaidro: “Tonikas trijskanis šeit ir trīs noturīgās skaņas – pirmā, trešā un piektā gammas skaņa, piemēram, Do–Mi–Sol.”
19. **PASS** — `solfedzo:compound-meter` — Pulsa dalījums. 3/4 (2+2+2 astotdaļas) pret 6/8 (3+3) skaidri izteikts.
20. **PASS** — `solfedzo:compound-meter` — Pilnas takts ilgums. Punktēta ceturtdaļa + ceturtdaļa + astotdaļa = 3+2+1; palīdz aprēķināt arī trūkstošo laiku.
21. **FLAG** — `solfedzo:triad` — Akorda pamatjēdziens. 4. klases teksts sāk ar divām tercām, nepaskaidro, no cik dažādām skaņām akords sastāv. Pievienot: “Trijskanis ir akords no trim dažādām skaņām, ko pamatveidā sakārto pa divām tercām.”
22. **PASS** — `solfedzo:triad` — Stereotipu novēršana. Mažoru/minoru nepiesaka tikai kā priecīgo/skumjo.
23. **PASS** — `solfedzo:interval-all` — Pilna oktāvas atgādne. 0–12 pustoņi, ieskaitot prīmu, tritonu, sekstas un septīmas.
24. **PASS** — `solfedzo:interval-all` — Klausīšanās paņēmiens. Papildintervāls līdz oktāvai un piemēri 9+3, 11+1.
25. **FLAG** — `solfedzo:triads-inversions` — Dzirdes pazīmes. Nosaukumi 53,63,64 doti, bet konkrētas secīgās distances palīdzētu salīdzināt akordus patstāvīgi. Pievienot “Ciešā pamatveidā mažoram secīgās distances ir 4+3, 63 – 3+5, 64 – 5+4; minoram attiecīgi 3+4, 4+5, 5+3 pustoņi.”
26. **FLAG** — `solfedzo:rhythm-advanced` — Pārbaudes frakcijas. Bankā atbildes ½,¼,⅓,1½; tekstā tās nav kartētas vienuviet. Ievietot “Astotdaļnots = ½, sešpadsmitdaļnots = ¼, viena astotdaļnošu trioles daļa = ⅓, punktēta ceturtdaļnots = 1½, punktēta astotdaļnots = ¾ no ceturtdaļnots ilguma.”
27. **PASS** — `solfedzo:rhythm-advanced` — Sinkopes ritma paraugs. Astotdaļa + ceturtdaļa + astotdaļa demonstrē skaņas sākumu vājajā pulsa daļā.
28. **FLAG** — `solfedzo:interval-resolutions` — Attāluma maiņa. Pretkustības piemēri pareizi, bet arī vienvirziena kustība var mainīt intervālu. Pievienot “Arī abas balsis var virzīties vienā virzienā un mainīt attālumu. Salīdzini otrā un pirmā intervāla pustoņu skaitu, ne tikai bultiņu virzienu.”
29. **FLAG** — `solfedzo:seventh` — Dzirdes atšķiršanas algoritms. Apvērsumu skaņu rinda dota, bet trūkst secīgo intervālu pazīmju. Pievienot “Ciešā izkārtojumā D7: 4+3+3, D65: 3+3+2, D43: 3+2+4, D2: 2+4+3 pustoņi.”
30. **PASS** — `solfedzo:sequences` — Divu elementu atmiņa. Pauze un atsevišķu pozīciju pieraksts māca secību, ne tikai elementu kopu.
31. **FLAG** — `solfedzo:dictation` — Pakāpju secības paraugs. Pārbaudē jāidentificē arī melodiju pakāpju secība, bet piemērs aptver tikai ritmu. Pievienot jaunu piemēru “Do mažorā Do ir I; Do–Fa–Re–Mi pieraksta I–IV–II–III. Vispirms nostiprini toniku un tad atrodi katru skaņu gammā.”
32. **FLAG** — `solfedzo:dictation` — Valodas sīkums. Pitfall ir “vienā klausīšanās reizē reizē” – dzēst atkārtoto vārdu.
33. **PASS** — `solfedzo:final` — Godīgs pārbaudes tvērums. Skaidri pasaka, ka pārbaude nevērtē pilnu dziedāšanu un rakstisku diktēšanu.
34. **PASS** — `theory:notes` — Skaņurindas robežas. Virzieni un pārejas no Si uz Do / Do uz Si ir apgūstamas no teksta.
35. **PASS** — `theory:letter-names` — Divas burtu sistēmas. H un B izskaidrotas Latvijas skolām un angļu valodas kontekstam.
36. **PASS** — `theory:staff` — Līniju un atstarpju orientieri. Tabula dod visas 5 līnijas un 4 atstarpes, piemērs liek skaitīt no apakšas.
37. **FLAG** — `theory:duration` — Nošu formu pazīmes. 1. klases uzdevumos jānolasa attēloti simboli, tomēr tekstā tikai pasaka, ka galviņas/kātiņi/karodziņi palīdz. Pievienot “Veselai notij ir tukša galviņa bez kātiņa, pusnotij – tukša galviņa ar kātiņu, ceturtdaļnotij – aizpildīta galviņa ar kātiņu, astotdaļnotij viens karodziņš vai viena sija, sešpadsmitdaļnotij divi. Paužu simbolus nosauc pēc tā paša ilguma.” Vēlams ilustrēts nošu/paužu pārskats ar etiķetēm.
38. **FLAG** — `theory:duration` — Ilgumu pārvēršana astotdaļās. p1,p3,p4,p5/c1,c3,c4,c5 prasa astotdaļnotīs, tabula tikai ceturtdaļās. Pievienot “Ja jāskaita astotdaļnotīs, reizini ceturtdaļnošu vienību skaitu ar 2; 1 pusnots = 4 astotdaļnotis, 1 ceturtdaļnots = 2.”
39. **FLAG** — `theory:meter` — Trūkstošais ilgums. Uzdevumos jāatņem jau pierakstītais no pilna taktsmēra īpaši astotdaļnotīs. Pievienot “2/4, 3/4, 4/4 pilna takts satur 4, 6, 8 astotdaļnošu vērtības. 3/4 taktī pusnots un astotdaļnots veido 5 astotdaļas; trūkst 1.”
40. **PASS** — `theory:alterations` — Zīmju darbība. Diēzs, bemols, bekars, atslēgas zīmes un takts zīmes; minēts līgas izņēmums.
41. **FLAG** — `theory:major` — Tonikas nosaukums. Teikums “Tonika I, III un V veido...” ir neveikls un var sajaukt toniku ar trijskani. Aizstāt “Tonikas trijskani veido I, III un V pakāpe; I ir tonika, III un V ir pārējās noturīgās pakāpes.”
42. **FLAG** — `theory:minor` — Abreviatūru atgādinājums. Patstāvīgā lasīšanas lapā T–P shēmas nav izskaidrotas, kaut tas citā lapā darīts. Ievietot “T = tonis, P = pustonis.”
43. **PASS** — `theory:interval` — Noteikšanas divi kritēriji. Pakāpes un pustoņu skaits izskaidro Re–Fa♯ pret Re–Sol♭.
44. **PASS** — `theory:key-signatures` — Paralēlās un viennosaukuma tonalitātes. Nošķirtas, un zīmju secības izrakstītas.
45. **PASS** — `theory:triad` — Kvalitāte un apvērsums. Formula un basu piemēri ļauj rekonstruēt pārbaudītās kvalitātes un 53/63/64.
46. **FLAG** — `theory:functions` — Lielie un mazie burti. T/t un S/s situācijas parādītas piemēros bez tieša skaidrojuma. Ievietot “T un S apzīmē mažora, t un s minora galvenos trijskaņus; harmoniskajā minorā dominantes trijskanis parasti ir mažora, tādēļ D.”
47. **FLAG** — `theory:leading-seventh` — Mazais pamazinātais. Pārbaudē jāatpazīst 3+3+4, lasāmi dots 10 pustoņu kopējais attālums, bet ne secīgās tercas. Pievienot “Mazajā pamazinātajā secīgās tercas ir 3+3+4, pilnīgi pamazinātajā 3+3+3 pustoņi.”
48. **PASS** — `history:elements` — Klausīšanās viena pazīme vienā reizē. Pārliecinoša iesācēja metode ar tempa, dinamikas un tembra atšķirību.
49. **FLAG** — `history:folk` — Vienbalsība un daudzbalsība. Tēma testē vienbalsību, bet atšķirību tikai nosauc. Pievienot “Vienbalsīgā skanējumā ir viena melodiskā balss, ko var izpildīt vairāki cilvēki; daudzbalsībā vienlaikus skan atšķirīgas patstāvīgas vai pavadošas balsis.”
50. **FLAG** — `history:modern` — 8. klases termini. Atonalitāte un divpadsmit skaņu metode paliek neizskaidroti. Pievienot “Atonalitāte nozīmē mūziku bez tradicionāla, skaidri izteikta mažora/minora tonālā centra. Divpadsmit skaņu metodē skaņu organizācijai izmanto 12 skaņu klašu noteiktu secību.”

## Cikls 6: 9.–12. klase / I–IV kurss: teorijas dziļums, priekšzināšanas un pārneses prasmes

Sākotnēji 28/50 PASS, 22/50 FLAG.

1. **FLAG** — `solfedzo:high-compound` — Oktāvu pieraksta priekšzināšanas. Piemēri Do4 un Re♭5 nav paskaidroti patstāvīgajā lasīšanā. Ievietot “Do4 = pirmās oktāvas do, Do5 = otrās oktāvas do.”
2. **PASS** — `solfedzo:high-compound` — Klausīšanās metode. Oktāvas reducēšana domās, tad m9/l9/m10/l10 nosaukšana un atšķirīga pieraksta ierobežojums.
3. **FLAG** — `solfedzo:high-degrees` — Visu pakāpju atgādne. Tiek pārbaudītas atšķirīgas pakāpes, bet tikai III un VII skaitliskas attiecības izskaidrotas. Pievienot “No tonikas mažorā I–VII: 0,2,4,5,7,9,11; harmoniskajā minorā 0,2,3,5,7,8,11 pustoņi.”
4. **PASS** — `solfedzo:high-sevenths` — Astoņi septakordu tipi. Pilnie nosaukumi un attālumu tabula atbilst vērtētajām kvalitātēm.
5. **PASS** — `solfedzo:high-sevenths` — Salīdzināšana. Vienas septīmas intervāla izmaiņas metode un kvalitātes/funkcijas nošķīrums.
6. **PASS** — `solfedzo:high-functions` — Atskaites akords. Skaidrs, ka pirmais atskaites akords nav viens no trim nosaucamajiem.
7. **FLAG** — `solfedzo:high-functions` — Praktiska tonalitātes dzirdes pazīme. chordSequence ģenerē akordus pamatveidā, bet lasīšana nemāca salīdzināt sakni/basu. Pievienot “Šajos piemēros akordi ir pamatveidā: salīdzini to zemākās skaņas ar atskaites toniku. I=T, IV=S (5 pustoņi virs tonikas), V=D (7 pustoņi). Citā salikumā bass var nebūt pamatskaņa.”
8. **PASS** — `solfedzo:high-sequences` — Trīs pozīciju atmiņa. Sadalīšana pausēs un visu triju intervālu pārbaude.
9. **FLAG** — `solfedzo:high-rhythm` — Taktsmēru vienību aprēķins. Praksē 5/4 grupējums, pārbaudē iztrūkstošais 4/4 ilgums un pilnās 5/4 sešpadsmitdaļas. Pievienot “Pilnā 4/4 taktī ir 16 sešpadsmitdaļnošu vienību; 5/4 – 20, ko var grupēt 2+3 vai 3+2 ceturtdaļās. No pilnās takts vienību skaita atņem jau pierakstīto.”
10. **FLAG** — `solfedzo:high-rhythm` — Sinkopes jēdziens. Tieši pārbaudīts p4/c4/r4, bet lasītāja tekstā nav skaidrojuma. Pievienot “Sinkope rodas, ja skaņa sākas vājā pulsa daļā un turpinās pāri stiprākajai; tempu tas pats par sevi nemaina.”
11. **PASS** — `solfedzo:high-rhythm` — Izpildījuma ierobežojums. Skaitīšanas rezultāts netiek uzdots par faktiska izpildījuma precizitāti.
12. **FLAG** — `solfedzo:high-summary` — Ātri izmantojama atgādne. Lasa metodiku, bet no tēmas vien nav viegli atjaunot vērtības atšķirīgiem jauktiem uzdevumiem. Pievienot “Nonas 13/14, decīmas 15/16; VII harmoniskajā minorā atrodas pustoni zem tonikas; septakorda mazā/lielā/pamazinātā septīma 10/11/9; T–S–D balstās I–IV–V.”
13. **FLAG** — `theory:compound-intervals` — Kvalitāte pret attālumu. “Kvalitātei pieskaita 12 pustoņus” sajauc intervāla īpašību ar skaitlisko attālumu. Aizstāt “Pustoņu skaitam pieskaita 12; intervāla kvalitāte nemainās.”
14. **PASS** — `theory:compound-intervals` — Apvērsuma algoritms. Vienkāršajiem intervāliem skaitļi kopā 9 un kvalitāšu pāri.
15. **PASS** — `theory:modes` — Skaņkārtu formulas. Papilddaļā sniegti visi 7 pustoņu nobīžu raksti.
16. **PASS** — `theory:modes` — Tonālais centrs. Neizsecina skaņkārtu tikai no balto taustiņu kopas.
17. **PASS** — `theory:extended-harmony` — Septakordu pilnie nosaukumi. Astoņas salīdzinātās kvalitātes ar skaidrām skaitliskām formulām.
18. **FLAG** — `theory:extended-harmony` — Nona un skaidrs notācijas piemērs. “Do–Mi–Sol–Si–Re5 virs Do4” jaukts daļējs oktāvu pieraksts. Precizēt “Do4–Mi4–Sol4–Si4–Re5: piecas dažādas skaņas, nona Do4–Re5 ir liela, 14 pustoņu.”
19. **PASS** — `theory:rhythm-complex` — Trioles vispārinājums. Ļauj secināt 3 vienādas ceturtdaļas divu ceturtdaļu laikā.
20. **PASS** — `theory:rhythm-complex` — 3:2 piemērs. Sešas laika vietas 1,3,5 pret 1,4 konkretizē poliritmu.
21. **PASS** — `theory:advanced-summary` — DD7 apzīmējums. V7/V, konkrēta DD53 uzbūve un enharmoniskās skaņas saglabā skaidru teorijas un konteksta atšķirību.
22. **PASS** — `harmony:satb` — Balsis un salikums. Četru balsu nosaukumi un Do3–Sol3–Mi4–Do5 piemērs ar divkāršojumu.
23. **FLAG** — `harmony:satb` — Vienvirziena kustība. Retry r5 sagaida “Vienvirziena”, teorijā tikai paralēlā/pret/sānkustība. Pievienot “Vienvirziena kustībā abas balsis virzās vienā virzienā, bet intervāls var mainīties; paralēlkustībā intervāla veids saglabājas, piemēram, divas tercas.”
24. **FLAG** — `harmony:satb` — Plašāku balsu intervāls. Pārbauda Lielu nonu, retry decīmas; lasītājā tikai attālums līdz oktāvai. Pievienot “Skaitlis pēc skaņas ir oktāvas numurs; Do4 ir pirmās oktāvas do. Si3–Do5 = 13 pustoņi (m9), Do3–Mi4 = 16 (l10), ne sekunda/terca.”
25. **PASS** — `harmony:triad-connections` — Kopīgo skaņu piemērs. T un D kopīgais Sol paliek soprānā, pārējās augšējās balsis virzās lejup.
26. **FLAG** — `harmony:triad-connections` — Divu savienojumu mācīšana. Mērķis atšķirt harmonisku/melodisku, bet tikai harmonisks piemērs. Pievienot “Do mažorā S53 (Fa2–Fa3–La3–Do4)→D53 (Sol2–Re3–Sol3–Si3): bass augšup, augšējās balsis lejup, kopīgu skaņu nav; pārbaudi paralēlās kvintas un oktāvas.”
27. **PASS** — `harmony:cadence` — K64 mācīšana. 6→5 un 4→3 skaidri izskaidrotas ar Mi♭ mažora piemēru.
28. **PASS** — `harmony:sevenths` — SII apvērsumi. Papildlasījumā ir SII7, SII65, SII43, SII2 basa pakāpes.
29. **FLAG** — `harmony:secondary-dominants` — Pārnese uz citu mērķpakāpi. Bankā A7→re minors, E7→la minors, bet lasītājā tikai DD V7/V paraugs. Pievienot: “Sol mažorā Si7 (Si–Re♯–Fa♯–La)→mi minors īslaicīgi izceļ VI pakāpi; tas ir V7 attiecībā pret VI pakāpes minoru, ne obligāti modulācija.”
30. **PASS** — `harmony:modulation` — Modulācijas pierādījumi. Kopīgs akords, dominantes ievadskaņa, kadence un konteksts; viens akords vien nepierāda modulāciju.
31. **PASS** — `harmony:chromatic` — N6 saikne ar basu. Re♭–Fa–La♭ trijskaņa pirmā apvērsuma piemērs un re minorā basa Sol.
32. **FLAG** — `harmony:chromatic` — Pilns palielinātās sekstas akords. Teksts rāda tikai divas balsis un saka, ka citi toņi atšķiras, skolēns nevar izveidot pilnu akorda tipu. Pievienot “Do tonalitātē itāļu tipam La♭–Do–Fa♯ (četrbalsībā Do parasti divkāršo); franču tips pievieno Re, vācu tips Mi♭. La♭ iet uz Sol, Fa♯ uz Sol; pārējās balsis izvērtē, vācu tipam nereti starpā K64.” UPS avots zemāk.
33. **FLAG** — `harmony:period-analysis` — Harmoniskā ritma maiņu skaits. Praksē T,T,D,T = 2, retry T,T,T,D = 1, teorijā nekonkretizē atkārtojumu. Pievienot “Skaiti pārejas starp atšķirīgiem akordiem, nevis simbolu skaitu: S–S–D–T–T satur divas akordu maiņas (S→D, D→T).”
34. **FLAG** — `harmony:period-analysis` — Dotā uzdevuma saglabāšana. Prakse tieši testē mainītu doto soprānu un atbildēs nepilnu takti, bet algoritms to nenosauc par skaidru pārbaudi. Pievienot “Dotās melodijas skaņu augstumus un ritmu nemaini. Pilnas takts ilgums jāaizpilda ar notīm/pauzēm; uztakts ir atsevišķs gadījums.”
35. **PASS** — `form:period` — Simetriskas/nesimetriskas daļas. Papildsadaļa 4+4,4+6 un brīdinājums neanalizēt tikai takšu skaitu.
36. **FLAG** — `form:small` — Reprīzes divdaļu piemērs. Apraksts iekļauj, bet tabulā tikai A–B un trijdaļu formas. Pievienot “A | B(a′): A materiāla fragments atgriežas B beigās, bet nav trešās patstāvīgas daļas. A | B | A′: trīs atsevišķi posmi.”
37. **PASS** — `form:rondo-variations` — Salīdzināms atkārtojums. Shēmas atšķir refrēnu, tēmas transformāciju un atkārtotu modeli.
38. **FLAG** — `form:sonata` — Kodas funkcija. c5 pārbauda, vai koda var būt apjomīga/attīstoša; tekstā tikai iespējams papildposms. Pievienot “Koda var vienkārši nostiprināt noslēgumu vai būt izvērsta, turpinot tematisko attīstību.”
39. **PASS** — `form:analysis-summary` — Fūga no vispārīga atkārtojuma. Tēmas kontrapunktiska apstrāde un balsu saikne skaidri nošķir no rondo.
40. **PASS** — `instrumentation:families-score` — Klasifikācijas kritērijs. Skaņas rašanās, ne tikai materiāls, un elastīga partitūras secība.
41. **PASS** — `instrumentation:transposition` — Abu virzienu pārrēķins. Rakstīto uz skanošo nosaka instrumenta intervāls, pretējā virzienā otrādi; oktāvas norāde.
42. **PASS** — `instrumentation:technique` — Spēles paņēmienu pārbaudes saturs. Extra sniedz con sordino/bez surdīnes, arco un timpānu skaņas augstumu; robežu brīdinājums.
43. **FLAG** — `instrumentation:arrangement` — Tembrāls divkāršojums. p2 prasīto terminu raksturo vārdos, bet lasīšanas teorija to nenosauc. Pievienot “Tembrāls divkāršojums ir viena muzikāla līnija dažādu instrumentu tembros, reizēm unisonā vai oktāvās.”
44. **FLAG** — `instrumentation:arrangement` — Basa uzdevums. r1 jautā par basa lomu, lasītājā bass tikai iekļauts lomu sarakstā. Pievienot “Bass tonālā faktūrā bieži dod harmonisku un ritmisku pamatu.”
45. **FLAG** — `history:high-old` — Agrīnā baroka terminoloģija. Monodija ar pavadījumu un continuo lietoti bez skaidras definīcijas patstāvīgajā lapā. Pievienot “Monodija ar pavadījumu – viena izcelta melodiska balss, ko balsta harmonisks pavadījums. Basso continuo – pierakstīta basa līnija, virs kuras izpildītāji veido harmoniju.”
46. **FLAG** — `history:high-classical` — Operas apzīmējumu izpratne. Opera buffa ir tieši pārbaudīta, taču tikai piesaistīta Figaro kāzām. Pievienot “Opera buffa ir itāļu komiskās operas žanrs, bieži ar ikdienišķiem tēliem un komiskām situācijām.”
47. **PASS** — `history:high-romantic` — Programmatiskā/absolūtā mūzika. Atšķir mūzikas ieceres, neabsolutizējot robežas.
48. **FLAG** — `history:high-modern` — Atonalitāte un dodekafonija. Ir divpadsmit skaņu klase nepilnīgi izskaidrota, bet g11 var apgūt strukturālo principu. Pievienot “Atonalitāte – tradicionāls mažora/minora tonālais centrs nav struktūras pamats. Divpadsmit skaņu metodes pamatvirknē katra no 12 skaņu klasēm ir vienreiz, secību var transponēt, apvērst vai lasīt atpakaļ. Ne katra atonāla kompozīcija lieto šo metodi.”
49. **PASS** — `history:high-latvia` — Stilu salīdzināšanas adekvātums. Ietver darba žanru, instrumentāciju un laikmetu; neveido vienu vispārinātu nacionālu stilu.
50. **PASS** — `form:period` — Pašpārbaudes uzdevums. Atvērtajā jautājumā salīdzina divu teikumu kadences, atbilde pamato atvērtāku/pilnīgāku noslēgumu.

## Avoti un pārbaudes metode

- `lib/learning-path-reading-solfege.json`, `lib/learning-path-reading-theory.json`, `lib/learning-path-reading-history.json`, `lib/learning-path-reading-advanced.json`, `lib/learning-path-reading-extra.json`, `lib/learning-path-reading.ts` — izlasīti mērķi, sadaļu teksti, piemēri, kļūdu brīdinājumi, pašpārbaudes, papildsadaļas un tabulas.
- `lib/learning-path-curriculum.ts`, `lib/learning-path-lessons.ts` — izvērsti moduļu līmeņi un jautājumu teksti ar atbildēm. Ar esošo lokālo `tsx` rīku izvadīti visu 83 tēmu pārbaudes jautājumi un atlasīto tēmu prakses/atkārtojuma jautājumi; abu banku kvalitāte netika automātiski pārveidota.
- `components/learning/RhythmNotation.tsx` — simbolu attēlošanas faktiskās iespējas, lai pamatotu iesācēju vizuālās leģendas vajadzību.
- [University of Puget Sound – Types of Motion](https://musictheory.pugetsound.edu/mt21c/TypesOfMotion.html) — vienvirziena/pretkustības/paralēlkustības papildinājuma pārbaude.
- [University of Puget Sound – Types of Augmented Sixth Chords](https://musictheory.pugetsound.edu/mt21c/TypesOfAugmentedSixthChords.html) — itāļu, franču un vācu akordu skaņu sastāva salīdzinājums; [Voice Leading Augmented Sixth Chords](https://musictheory.pugetsound.edu/mt21c/VoiceLeadingAugmentedSixthChords.html) — iekšējo balsu un pārejas uz kadences kvartsekstakordu piesardzība. Piemēri šajā auditā ir brīvi teorētiski akordi un neizmanto aizsargātu skaņdarbu fragmentus.


## Atkārtotā pārbaude pēc labojumiem (darba kopija)

Pārlasīti visi 45 sākotnējie FLAG kritēriji pret jaunajiem JSON, papildsadaļām un TypeScript komponentēm. 45/45 satura kritēriji izturēti, tostarp viena vizuālā kritērija koda integrācija. Tā pārlūka attēlojums jāpārbauda atsevišķi; tabulas skaitliskie rezultāti un piemēri pārbaudīti neatkarīgi. Divi nebloķējoši terminoloģijas/valodas ieteikumi norādīti pie 5. cikla 28. un 29. kritērija. Sākotnējie 55 PASS nav pārskaitīti par jaunām pārbaudēm.

### 5. cikls: atkārtoti pārbaudīti 23/23

5. RECHECK PASS — Nošķirtas augstumu secība un ritma ilgumi/sākumu attālums.
6. RECHECK PASS — Pievienoti īss–īss–garš un īss–garš–īss, trīs sitieni katrā.
9. RECHECK PASS — Vienkāršs solis Do–Re un lēciens Do–Mi, norādīts sākotnējais pamatskaņu ierobežojums.
11. RECHECK PASS — Gamma definēta kā secīga skaņkārtas pakāpju virkne starp tonikām.
12. RECHECK PASS — Do mažora pirmās piecas pakāpes attēlotas ar abām ciparu sistēmām (1/I–5/V).
16. RECHECK PASS — Enharmoniskā vārda vietā iesācējam skaidrots vienādi skanošs atšķirīgs pieraksts.
18. RECHECK PASS — Tonikas trijskanis skaidrots ar trim noturīgām gammas skaņām Do–Mi–Sol.
21. RECHECK PASS — Trijskanis definēts kā trīs dažādu skaņu akords, pamatveidā pa tercām.
25. RECHECK PASS — Ciešā salikuma seši attālumu piemēri pārbaudīti: M 4+3,3+5,5+4; m 3+4,4+5,5+3.
26. RECHECK PASS — Ievietotas piecas prasītās frakciju vērtības: ½,¼,⅓,1½,¾.
28. RECHECK PASS — Norādīts, ka vienā virzienā kustīgas balsis var mainīt attālumu; skaitāmi pustoņi. Ieteikums valodai: sašaurinājuma nosacījumu formulēt nepārprotami (zemākā balss augšup, augstākā lejup).
29. RECHECK PASS — Pārbaudītas D7, D65, D43, D2 intervālu distances un atbilstošie kumulatīvie skaitļi. Ieteikums valodai: pirms visu apvērsumu rindas “ciešā salikumā”, nevis “ciešā pamatveidā”.
31. RECHECK PASS — Papildsadaļā Do–Fa–Re–Mi = I–IV–II–III, dota atskaites tonikas metode.
32. RECHECK PASS — Atkārtotais vārds “reizē” izņemts.
37. RECHECK PASS — Tekstā dotas visu piecu ilgumu formas un paužu saikne. ReadingDurationLegend satur piecas notis, piecas pauzes, skaidras etiķetes; TheoryReading to izsauc tieši theory:duration. Koda līmenī izturēts, vizuālais pārlūka renderējums atstāts atsevišķajai UI pārbaudei.
38. RECHECK PASS — Ceturtdaļvienību reizināšana ar 2; 4 astotdaļas pusnotī, 2 ceturtdaļnotī.
39. RECHECK PASS — 2/4,3/4,4/4 atbilst 4,6,8 astotdaļām; pārbaudīts 3/4 piemērs 6−5=1.
41. RECHECK PASS — I ir tonika, I/III/V – noturīgās skaņas un tonikas trijskanis.
42. RECHECK PASS — T un P skaidri definēti minora shēmā.
46. RECHECK PASS — T/S un t/s kvalitātes atšķirtas, harmoniskā minora D izskaidrota.
47. RECHECK PASS — 3+3+4 un 3+3+3 atšķirība pareizi ievietota.
49. RECHECK PASS — Vienas melodiskās balss un daudzbalsības definīcijas ievietotas.
50. RECHECK PASS — Atonalitāte un divpadsmit skaņu metode definēta iesākuma līmenī.

### 6. cikls: atkārtoti pārbaudīti 22/22

1. RECHECK PASS — Do4 un Do5 skaidroti starptautiskajā oktāvu pierakstā.
3. RECHECK PASS — Abas I–VII kartes pareizas: mažors 0,2,4,5,7,9,11; harmoniskais minors 0,2,3,5,7,8,11.
7. RECHECK PASS — Pamatveida basa salīdzinājums ar toniku, IV=5, V=7, apvērsuma izņēmums.
9. RECHECK PASS — 4/4=16, 5/4=20 sešpadsmitdaļas; atņemšanas piemērs 16−11=5, 2+3 un 3+2.
10. RECHECK PASS — Sinkope definēta ar vājās pulsa daļas sākumu un turpinājumu pāri stiprākajai; ne tempam.
12. RECHECK PASS — Papildsadaļā nonu, decīmu, VII pakāpes, septīmu un funkciju atgādne.
13. RECHECK PASS — 12 pieskaita pustoņu skaitam, ne intervāla kvalitātei; kvalitāte nemainās.
18. RECHECK PASS — Pilns Do4–Mi4–Sol4–Si4–Re5 pieraksts, 14 pustoņu nona.
23. RECHECK PASS — Vienvirziena kustība definēta, paralēlā atšķirta pēc pakāpju lieluma saglabāšanas.
24. RECHECK PASS — Papildsadaļā Do3–Re4=14, Si3–Do5=13, Do3–Mi4=16; skaitliski pārbaudīti visi.
26. RECHECK PASS — S53→D53 piemērs pievienots; F2/F3/A3/C4→G2/D3/G3/B3. Visas augšējās balsis lejup, bass augšup; visos sešos balsu pāros nav paralēlu tīru kvintu vai oktāvu.
29. RECHECK PASS — Sol mažora Si7→mi minors piemērs derīgs, V7/vi apzīmējums pareizs.
32. RECHECK PASS — Itāļu La♭–Do–Fa♯, franču La♭–Do–Re–Fa♯, vācu La♭–Do–Mi♭–Fa♯; atrisinājums Sol, itāļu divkāršojums un vācu K64 pievienots.
33. RECHECK PASS — S–S–D–T–T divas maiņas, ne piecas; pareizi skaitīta funkciju maiņa.
34. RECHECK PASS — Dotais soprāns/bass jāsaglabā, pilnu takti pārbauda katrā balsī.
36. RECHECK PASS — A | B(a′) un A | B | A′ atšķirības ar patstāvības pazīmi.
38. RECHECK PASS — Koda var nostiprināt noslēgumu vai turpināt tematisko attīstību.
43. RECHECK PASS — Tembrāls divkāršojums nosaukts un izskaidrots.
44. RECHECK PASS — Basa harmoniskā un ritmiskā pamata loma izskaidrota.
45. RECHECK PASS — Vēsturiskā monodija – solo balss ar harmonisku pavadījumu; continuo pierakstīts bass un veidota harmonija.
46. RECHECK PASS — Opera buffa definēta kā itāļu komiskās operas žanrs.
48. RECHECK PASS — Atonalitāte nošķirta no divpadsmit skaņu metodes; 12 klases vienreiz pamatvirknē, transponēšana/apvēršana/retrogrāde.


### Galīgā precizējumu verifikācija

Pēc iepriekšējās atkārtotās pārbaudes papildus pārlasīti divi ieteiktie valodas precizējumi. 5. cikla 28. kritērijs — PASS: skaidri nosaukts nosacījums “ja zemākā balss iet augšup un augstākā lejup, intervāls sašaurinās”. 29. kritērijs — PASS: visu četru D7 apvērsumu intervālu distances tagad pareizi ievadītas ar “Ciešā salikumā”, ne “Ciešā pamatveidā”. 37. kritērijs — PASS statiskā pārbaudē: `TheoryReading.tsx` importē `ReadingDurationLegend` un izsauc to `theory:duration` atslēgai; diagrammā ir pieci nošu un pieci paužu pieraksti un skaidras norādes. Pārlūka vizuālo pārbaudi šī audita veicējs nav veicis un neieskaita.

Rezultāts pēc labojumiem: 45/45 sākotnēji atzīmētie kritēriji izturēti atkārtotā statiskā pārbaudē. Kopā ar 55 sākotnēji izturētajiem kritērijiem: 100/100 šīs konkrētās satura audita prasības apmierinātas (tas nav apliecinājums visas sistēmas vai visu materiālu absolūtai nekļūdībai).
