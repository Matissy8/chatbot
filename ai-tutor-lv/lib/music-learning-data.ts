import type { PublicPracticeQuestion } from "@/lib/practice-data";

export const flashcards = [
  { id: "allegro", term: "Allegro", category: "Itāļu mūzikas termini", definition: "Ātri un dzīvīgi.", example: "Allegro norāda uz strauju, enerģisku tempu." },
  { id: "andante", term: "Andante", category: "Itāļu mūzikas termini", definition: "Rāmi, soļojošā tempā.", example: "Andante ir mierīgs, dabisks temps." },
  { id: "forte", term: "Forte", category: "Dinamika", definition: "Skaļi.", example: "Forte apzīmē skaļu atskaņojumu." },
  { id: "piano", term: "Piano", category: "Dinamika", definition: "Klusināti, klusi.", example: "Dinamiskais apzīmējums p nozīmē piano." },
  { id: "crescendo", term: "Crescendo", category: "Dinamika", definition: "Pakāpeniski skaļāk.", example: "Skaļums pakāpeniski pieaug." },
  { id: "diminuendo", term: "Diminuendo", category: "Dinamika", definition: "Pakāpeniski klusāk.", example: "Skaļums pakāpeniski samazinās." },
  { id: "staccato", term: "Staccato", category: "Izpildījuma veids", definition: "Īsi un atdalīti.", example: "Staccato notis nesavieno garā, plūstošā skaņā." },
  { id: "legato", term: "Legato", category: "Izpildījuma veids", definition: "Plūstoši, savienojot skaņas.", example: "Legato frāzē notis pāriet cita citā bez pārtraukuma." },
  { id: "perfect-fifth", term: "Tīrā kvinta", category: "Intervāli", definition: "Tīrā kvinta (t5) aptver piecas pakāpes un ir 7 pustoņu plata.", example: "Do–Sol ir tīrā kvinta (t5)." },
  { id: "dominant-seventh", term: "Dominantes septakords (D7)", category: "Akordi", definition: "Četru skaņu akords, kas veidots uz skaņkārtas V pakāpes.", example: "C mažorā G7 sastāv no Sol–Si–Re–Fa." },
  { id: "note-h-b", term: "Kā atšķiras skaņas H un B?", category: "Nošu sistēma", definition: "H ir pamatskaņa Si, bet B ir par pustoni pazemināts Si (Si-bemols).", example: "Latvijas mūzikas skolās: H = Si, B = Si♭." },
  { id: "enharmonism", term: "Kas ir enharmoniski vienādas skaņas?", category: "Teorija", definition: "Skaņas, kas skan vienā augstumā, bet tiek nosauktas un pierakstītas atšķirīgi.", example: "Fis un Ges." },
  { id: "tritone", term: "Kuri intervāli veido tritonu (3 toņi)?", category: "Intervāli", definition: "Tritons ir palielināta kvarta (pl4) vai pamazināta kvinta (pm5); abi intervāli ir 6 pustoņu plati.", example: "Uz augšu: F–H ir pl4, H–F ir pm5. Salīdzinājumam: E–As ir pm4 (4 pustoņi), nevis tritons." },
  { id: "thirds", term: "Cik toņu ir lielajā un mazajā tercā?", category: "Intervāli", definition: "Lielajā tercā (l3) ir 2 toņi, mazajā tercā (m3) ir 1,5 toņi.", example: "Do–Mi ir l3, Re–Fa ir m3." },
  { id: "d7-inversions", term: "D7 uzbūve un apvērsumi", category: "Akordi", definition: "D7 būvē uz V pakāpes. Apvērsumi: D65 (kvintsekstakords), D43 (terckvartakords), D2 (sekundakords).", example: "C mažorā: G–H–D–F." },
  { id: "vii7-dim", term: "Pamazinātais ievadseptakords", category: "Akordi", definition: "Septakords uz paaugstinātās VII pakāpes harmoniskajā minorā (VII7 pam.).", example: "a minorā: Gis–H–D–F." },
  { id: "tempo-rubato", term: "Tempo rubato", category: "Itāļu mūzikas termini", definition: "Brīvs, elastīgs temps (burtiski — nozagts laiks), izteiksmīgi paātrinot vai palēninot kustību.", example: "Bieži sastopams romantiķu klavierēs." },
  { id: "smorzando", term: "Smorzando / Morendo", category: "Itāļu mūzikas termini", definition: "Pamazām izdziestot, pieklustot un palēninot līdz pilnīgam klusumam.", example: "Skaņdarba noslēgumā." },
  { id: "darzins-valsis", term: "Kurš komponists sacerējis Melanholisko valsi?", category: "Mūzikas literatūra", definition: "Emīls Dārziņš (1904).", example: "Latviešu profesionālās mūzikas klasika." },
] as const;

export type FlashcardId = (typeof flashcards)[number]["id"];

export const learningPathLessons = [
  {
    id: "notes",
    title: "Notis un nošu atslēgas",
    description: "Atpazīsti notis un saproti nošu atslēgu nozīmi.",
    prompt: "Izskaidro nošu atpazīšanu un nošu atslēgu nozīmi ar vienkāršiem mūzikas piemēriem.",
    prerequisite: null,
    progressId: null,
  },
  {
    id: "rhythm",
    title: "Taktsmēri un 4/4 ritms",
    description: "Iepazīsti taktsmēra skaitīšanu un notu ilguma attiecības.",
    prompt: "Izskaidro 4/4 taktsmēru un notu ilguma matemātiskās attiecības, parādot, kā saskaitīt vienu takti.",
    prerequisite: "notes",
    progressId: "rhythm",
  },
  {
    id: "intervals",
    title: "Intervāli un tīrā kvinta",
    description: "Salīdzini skaņu augstumus un atpazīsti intervālus.",
    prompt: "Izskaidro intervālus un tīro kvintu, izmantojot Do–Sol piemēru.",
    prerequisite: "rhythm",
    progressId: "intervals",
  },
  {
    id: "dominant-seventh",
    title: "D7 akorda atrisinājums",
    description: "Uzbūvē dominantes septakordu un izproti tā atrisinājumu.",
    prompt: "Parādi, kā C mažorā uz V pakāpes uzbūvē dominantes septakordu (G7) un kā tas atrisinās tonikā.",
    prerequisite: "intervals",
    progressId: "dominant-seventh",
  },
] as const;

export type LearningPathProgressId = Exclude<(typeof learningPathLessons)[number]["id"], "notes">;

export const guestQuickQuiz: (PublicPracticeQuestion & { correctAnswer: number; explanation: string })[] = [
  {
    id: "guest-interval-c-g",
    question: "Kāds intervāls veidojas starp notīm Do (C) un Sol (G)?",
    options: ["Lielā terca", "Tīrā kvinta", "Tīrā kvarta", "Oktāva"],
    correctAnswer: 1,
    explanation: "Do–Sol aptver piecas pakāpes un ir 7 pustoņu plats, tāpēc tas ir tīrā kvinta (t5).",
  },
];
