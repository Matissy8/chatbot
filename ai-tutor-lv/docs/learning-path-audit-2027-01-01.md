# Maestro mācību ceļu 100 veidu kvalitātes pārbaude — 2027-01-01

## Apjoms un metode
- 6 priekšmeti, 83 tēmas, 1284 uzdevumu varianti (428 prasmes × treniņš, pārbaude, atkārtojums); pedagogiski patstāvīgas tēmas.
- 100 atšķirīgas, atkārtojamas pārbaudes: 83 konkrētām tēmām īpaši atlasītas muzikālās prasmes (249 fiksētas doto piemēru atbildes) un 17 kopīgas kategorijas visiem atbilstošajiem jautājumiem. Tas nav 100 neatkarīgu cilvēku vērtējums vai simtkārtēja identiska testa palaišana.
- Papildus manuāli pārskatīti visu satura moduļu teorijas skaidrojumi, atbilžu varianti, nosaukumu un mācību mērķu saskaņa; atkārtoti palaistas iepriekšējās neatkarīgo aprēķinu pārbaudes (506 skaņu, nošu, intervālu, akordu, skaitļu un rakstīto augstumu atbildes).
- Skripts: `node node_modules/tsx/dist/cli.mjs scripts/verify-learning-path-audit.ts`. Izvada atsevišķu pārbaudes nosaukumu, rezultātu un kopskaitu.

## Būtiskākie precizējumi
1. Solfedžo: trijskaņu un septakordu pamatveids (ne tikai apvērsums); dominantes tips bez tonālā konteksta; triole; sinkope; ritma vienības atkarība no metra; enharmoniska raksta nenoteiktība pēc dzirdes vien. Tēmu nosaukumi nepiesola akordu secības, ja tēmā ir tikai intervāli.
2. Mūzikas teorija: nots, ceturtdaļnots, astotdaļnots, sešpadsmitdaļnots un puspauze; alterācijas zīmju darbība; pilnas takts un uztakts atšķirība; pareiza minoru jautājuma gramatika; skaņkārtas attālumi no tonikas, nevis secīgie intervāli.
3. Mūzikas literatūra: instrumentu klasifikācija papildināta arī ievadā; daudzbalsības un polifonijas atšķirība; klarnetes un Džakomo Pučīni vārda rakstība; operas pirmsākumi renesanses un baroka mijā; Gustava Mālera simfonija-kantāte un Bergamaskas svītas nosaukums.
4. Harmonija: akorda pamatskaņa un pamatveids; plagālā kadence; neapoliešu sekstakords; novirze un modulācija; salikto intervālu analīze (Do3–Mi4 un Re3–Fa4 ir decīmas, nevis vienkāršas tercas).
5. Mūzikas forma: divdaļu formas daļas ne obligāti veido pilnīgi atšķirīgs tematisms; korekti ierobežots salikto formu tematiskā satura nosaukums; imitācija nav raksturīga tikai fūgai.
6. Instrumentācija: starptautiskā oktāvu pieraksta skaidrojums (Do4 = pirmās oktāvas do), transpozīcijas jautājumi un koncertskaņas, arco, instrumentu saimju nosaukumi.

## Pārbaudes rezultāts un robežas
- 100/100 skripta pārbaudes sekmīgas pēc labojumiem; iepriekšējās satura, ritma un izolētā PostgreSQL pārbaudes sekmīgas. Atsevišķi pārbaudīta lietotāju nodalīšana, nepilni un neatļauti iesniegumi, atkārtota nosūtīšana, mērķēts atkārtojums, saglabātā pirmā atbilde, pārbaudes versijas.
- Mainītas 39 pārbaudes bankas, 44 saglabātas precīzi nemainītas. Viesa progress turpmāk tiek saistīts ar bankas versiju, novecojušu pārbaudi neieskaitot; nemainīto tēmu progress paliek saglabājams. Serveris jau glabāja rezultātus pēc bankas versijas. Versijā mainītā satura rezultāti tiek pārbaudīti no jauna.
- Ieteicamais klašu sadalījums nav valsts oficiālā programma. Diktāti, dziedāšana, pilnvērtīga divu roku ritma pārbaude un visa brīvā četrbalsīgā harmonizācija nav automātiski novērtējami ar šo mācību ceļu. Reāla repertuāra klausīšanās, skolotāja novērtējums un fiziskās ierīces ritma aiztures kalibrēšana paliek atsevišķi.
- Tikai dot/learning-path-v2 un atsevišķais maestro-voice-test. Main un produkcijas datubāze nav mainīti.

## Pārbaudītie terminoloģijas un repertuāra avoti
- Latvijas Nacionālā kultūras centra mūzikas teorijas materiāls: https://www.lnkc.gov.lv/lv/media/20897/download?attachment=
- LNKC diagnostikas darbs: https://www.lnkc.gov.lv/lv/media/29472/download?attachment=
- Tēzaurs, ceturtdaļnots un pusnots: https://mlvv.tezaurs.lv/ceturtda%C4%BCnots%3A1 ; https://mlvv.tezaurs.lv/pusnots
- JVLMA mūzikas zinātnes raksti, neapoliešu sekstakords: https://www.jvlma.lv/data/sadala_muzikas_akademijas_raksti/2010.pdf
- JVLMA plagālā secība: https://scriptamusica.lv/index.php/mar/article/download/209/272/697
- Nacionālā enciklopēdija: https://enciklopedija.lv/skirklis/109045-Gustavs-M%C4%81lers ; https://enciklopedija.lv/skirklis/192431 ; https://enciklopedija.lv/skirklis/148176-opera
- Ventspils Mūzikas vidusskola, Debisī: https://www.vmv.gov.lv/wp-content/uploads/2020/10/debisi-cv-1.pdf
- Latvijas Mūzikas informācijas centra katalogs: https://www.lmic.lv/uploads/kcfinder/files/Katalogs.pdf
