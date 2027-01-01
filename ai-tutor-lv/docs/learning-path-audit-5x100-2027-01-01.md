# Maestro — pieci atšķirīgi 100 pārbaužu cikli (2027-01-01)

## Apjoms un rezultāti
Pārbaudītais sākuma stāvoklis: `cd7ffbd`, seši mācību priekšmeti, 83 tēmas, 1284 uzdevumu varianti. Pieci neatkarīgi pārbaudes cikli meklēja citas kļūdas, nevis atkārtoja iepriekšējo 100 kritēriju skriptu.

| Cikls | Sākumā atbilda | Atzīmēti pilnveidojumi vai robežgadījumi | Pēc labojumiem |
|---|---:|---:|---:|
| 1. Muzikālā teorija, harmonija un transpozīcija | 93 | 7 | 100/100 |
| 2. Mūzikas vēsture, formas, instrumentu terminoloģija | 96 | 4 | 100/100 |
| 3. Mācību piemēru taisnīgums, skaidrojumi, pārbaudes un atkārtojums | 71 | 29 | 100/100 (29 atzīmētie no jauna pārbaudīti) |
| 4. Audio sekvences, ritmika, notācija un ritma vērtēšana | 69 | 31 | 100/100 |
| 5. Jaukšanas algoritms, sesijas, progress, skaitļi un serveris | 68 | 32 | 100/100 |
| **Kopā** | **397** | **103** | **500/500 pārbaudītie kritēriji atbilst** |

103 atzīmētie gadījumi nav 103 atšķirīgas kļūdas: vairāki gadījumi ir viens cēlonis dažādos jautājumos, dažiem bija tikai pedagogiski skaidrojumu uzlabojumi; viens idempotentas pabeigtas pārbaudes atkārtots pieprasījums atstāts kā apzināta paša lietotāja darbības atjaunošana. Šis ir kvalitātes audits, ne garantija, ka jebkāda iespējama cita kļūda ir izslēgta.

## Pārbaudes metodika
1. 100 atšķirīgi teorijas kritēriji: solfedžo 3, mažors/minors 18, intervāli 12, tonalitātes 15, trijskaņi un funkcijas 18, atrisinājumi/septakordi 18, DD/kadences 6, transpozīcija 3, papildu formulējumi 7. Pēc labojumiem viss cikls atkārtoti 100/100.
2. 100 konkrētu vēstures/formas/instrumentācijas jautājumu un terminu pārbaudes: pirms vidusskolas 22, vidusskolas vēsture 20, forma 21, instrumentācija 20, 20. gs. un Latvijas mūzika 17. Pēc labojumiem viss cikls atkārtoti 100/100.
3. 100 mācību prasmju tripleti (300 treniņa, pārbaudes un atkārtojuma jautājumi). Solfedžo 19/20, teorija 17/20, literatūra 6/20, harmonija 9/15, forma 11/15, instrumentācija 9/10. Visi 29 uzlabojamie tripleti pēc izmaiņām atsevišķi pārskatīti; atbilst kritērijiem.
4. 100 audio un vizuālie kritēriji: 30 dzirdes ritmi, 22 ritmu piesitienu algoritma salīdzinājumi ar neatkarīgu pilno pārmeklēšanas orākulu 40/180 BPM (11 modeļi), 30 intervālu un funkciju secības, 18 React SVG nošu attēlu pārbaudes. Viss cikls atkārtoti 100/100. Precīzu vienādu audio stimulu vienas tēmas vienā posmā vairs nav.
5. 100 tehniski kritēriji: 25 melnrakstu atjaunošana, 10 progress/versijas, 15 sajaukšanas permutācijas, 20 skaitļu klienta/servera saskaņa, 30 sintētiski PGlite SQL gadījumi. Viss cikls atkārtoti 100/100. Papildus 3 320 derīgi melnrakstu stāvokļi (83 tēmas × viesis/konts × 20 fiksēti stāvokļi) veiksmīgi atjaunoti lokāli, nevis reālā kontā.

## Galvenie labojumi
- DD7 pieraksts V7/V; K64, D7, palielinātās sekstas akordu un autentisku kadences atrisinājumu konteksts; pilna 4/4 takts, ne uztakts; akorda basa skaņas un skaņkārtu formulējumi.
- Klavesīns, Bartoka Mikrokosmoss, sonātes cikla un formas A–B–A′ precizēšana; augstāko klašu vēstures skaidrojumi sasaistīti ar konkrētiem autoriem un darbiem, piemēram, Berlioza Fantastiskā simfonija, Dārziņa Lauztās priedes, Ivanova Atlantīda. Mūzikas formas atkārtošanas uzdevumi pārbauda to pašu prasmi; precizēta B♭ klarnetes un trompetes transpozīcija un nošu starptautiskie apzīmējumi.
- Sekvenču uzdevumos katrs maldinātājs maina tieši vienu no trim komponentiem. Visas trīs jāsadzird, lai izslēgtu visus maldinātājus. Nevienu nedrīkst noteikt tikai pēc pirmā intervāla vai akorda.
- Trioļu un sinkopes uzdevumos visās trijās fāzēs ir attiecīgais muzikālais elements; alternatīvas ir vienāda ilguma. Izšķirti divi identiski IV pakāpes piemēri un citas atkārtotas audio kopas.
- Seeded Fisher–Yates ar 32 bitu sajaukšanu sasniedz visas 2–6 elementu permutācijas pārbaudītajos 16 384 seed vērtību intervālos (2/6/24/120/720). Salīdzinājumam iepriekš 4/5/6 elementiem bija tikai 12/24/180 permutāciju. Servera izvēles vairs nav vienmēr atbilde pirmajā vietā; serveris saglabā skaitlisko uzdevumu tukšo izvēļu masīvu. Vērtēšanas funkcija atzīst tādas pašas atstarpes kā pārlūka ievade.
- Melnrakstu struktūra, fāzes, prasmes, jautājumu secība, atbildes, indeksi un firstScore konsekvence tiek validēti, pirms turpina mācības. Nederīgs melnraksts atgriež tēmā no sākuma, neiestrēgst un nerada nepamatotu progresu. Atbildes variantu secība saglabājas stabila pēc pārlādes. Ritma piesitienus sakārto hronoloģiski un droši apstrādā kļūdas; klausīšanās pogas atbloķēšanu piesaista pēdējās skaņas pabeigšanai, ar aptuvenu aparatūras aiztures rezervi.

## Atkārtojamie regresijas testi
`node node_modules/tsx/dist/cli.mjs scripts/verify-learning-path-five-cycles.ts`: 116 papildu pārbaudes par konkrētajām atradnēm. Iepriekšējais 100 kritēriju komplekts, 506 neatkarīgie muzikālie aprēķini, ritmu paraugu testi un `scripts/verify-learning-path-db.mjs` atkārtoti palaisti pirms laidiena: visi sekmīgi. TypeScript un mērķētais ESLint arī sekmīgi. Vairāk nekā 500 izpildītas pārbaudes, bet papildu gadījumi uzrādīti atsevišķi, lai neuzpūstu piecu ciklu skaitu.

## Drošība un robežas
36 mainītas pārbaudes bankas (47 identiskas iepriekšējai versijai), bez tēmu vai uzdevumu skaita izmaiņām. Mainītas tikai attiecīgo banku versijas. Atkārtoti jāpārbauda mainīta banka, nemainīto tēmu progress paliek saglabājams. Izolētā PGlite pārbaudīts precīzs banku un abu mainīto SQL funkciju atjauninājums, to kontrolsummas un nemainīgas izpildes atļaujas; sintētiski lietotāji izolēti. Atsevišķajā maestro-voice-test datubāzē 83 tēmas, 428 pārbaudes un 428 atkārtojumi; pilnas bankas kontrolsumma 39b2e20a24b9c392d72b97310fa583ab, abu funkciju kontrolsumma 19b1f25d2e2c2f7731b76277aa7fa18f, atļaujas pārbaudītas. Tiešsaistes lietotāja saskarne jāpārbauda pēc testa laidiena izvietošanas. Publiskais main un ražošanas datubāze nav darba joma.

Mācību ceļš ir atbalsta rīks, ne oficiāls eksāmens; atbilžu bankas ir publiskā klienta materiāls, tāpēc servera variantu jaukšana mazina netīšu mājienu, bet nepadara materiālu par slepenu eksāmenu. Nav pārbaudīta fiziska latences kalibrācija, fizisks skārienekrāns vai reāls testa konts pārlūkā. Kursu sadalījums ir Maestro ieteikums.

## Pārbaudītie avoti (izlase)
- Klavesīns: https://mlvv.tezaurs.lv/klaves%C4%ABns%3A1
- Bartoka Mikrokosmoss: https://www.lmic.lv/uploads/kcfinder/files/Hansena_MS_LMIC.pdf#page=3
- Dubultdominantes septakords: https://musictheory.pugetsound.edu/mt21c/WritingSecondaryDominants.html
- Emīls Dārziņš: https://enciklopedija.lv/skirklis/32412
- Jānis Ivanovs: https://www.lmic.lv/uploads/kcfinder/files/Katalogs.pdf#page=68
