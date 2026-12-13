import { card, display, displayRun, key, letterNames, mod, pid, solfege, spell, textCards, type CurriculumCard, type Pitch } from "./flashcard-curriculum-tools";
import { repertoireFlashcards } from "./flashcard-curriculum-repertoire";

const octaves = ["subkontraoktāvas", "kontraoktāvas", "lielās oktāvas", "mazās oktāvas", "pirmās oktāvas", "otrās oktāvas", "trešās oktāvas"] as const;
const staff = [
  ["treble", "Sol atslēgā", "Sol atslēgas atskaites punkts ir pirmās oktāvas sol uz 2. līnijas", 30],
  ["bass", "Fa atslēgā", "Fa atslēgas atskaites punkts ir mazās oktāvas fa uz 4. līnijas", 18],
  ["alto", "Do alta atslēgā", "Do alta atslēgas atskaites punkts ir pirmās oktāvas do uz 3. līnijas", 24],
  ["tenor", "Do tenora atslēgā", "Do tenora atslēgas atskaites punkts ir pirmās oktāvas do uz 4. līnijas", 22],
] as const;
const positions = [-4, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
function staffPosition(p: number): string {
  if (p === -4) return "uz otrās palīglīnijas zem sistēmas";
  if (p === -2) return "uz pirmās palīglīnijas zem sistēmas";
  if (p === -1) return "tieši zem pirmās līnijas";
  if (p === 9) return "tieši virs piektās līnijas";
  if (p === 10) return "uz pirmās palīglīnijas virs sistēmas";
  return p % 2 === 0 ? `uz ${p / 2 + 1}. līnijas no apakšas` : `${(p + 1) / 2}. atstarpē no apakšas`;
}
const notation = [
  ...staff.flatMap(([id, name, reference, bottom]) => positions.map((p) => {
    const idx = bottom + p;
    return card("Nošu sistēma", `staff-${id}-${p < 0 ? "below" + -p : p}`,
      `Kura nealterēta nots ir ${name} ${staffPosition(p)}?`,
      `${octaves[Math.floor(idx / 7)]} ${solfege[mod(idx, 7)]} (${letterNames[mod(idx, 7)]}${Math.floor(idx / 7)}).`,
      `${reference}; katra nākamā līnija vai atstarpe maina skaņas nosaukumu par vienu soli.`);
  })),
  ...textCards("Nošu sistēma", [
    ["two-notes-same", "Divi do zem Sol sistēmas ir vienā augstumā, bet tikai pirmajam ir diēzs. Starp tiem nav taktslīnijas. Kā skan otrais?", "Arī otrais skan kā do diēzs.", "Lokālā alterācija tajā pašā taktī darbojas tai pašai notij tajā pašā oktāvā, ja zīme nav atcelta."],
    ["next-measure", "Nav atslēgas zīmju. Pēdējais fa taktī ir fa diēzs. Nākamajā taktī tā paša augstuma fa nav ne zīmes, ne saites. Kā tas skan?", "Kā nealterēts fa.", "Lokālais diēzs no iepriekšējās takts uz brīvi iesāktu jaunu noti nepāriet."],
    ["tied-accidental", "Kā skan otrais no diviem ar saiti pāri taktslīnijai savienotiem fa, ja pie pirmā ir diēzs?", "Turpinās tas pats fa diēzs.", "Saite paildzina vienu skaņu, tāpēc pār taktslīniju nav jauna uzbrukuma un augstums nemainās."],
    ["local-natural", "Atslēgas zīme ir fis. Pie konkrētā fa ir bekars. Kāds augstums jāspēlē tieši šajā vietā?", "Nealterēts fa.", "Bekars atceļ diēzu vai bemolu šai notij; nākamajā taktī bez jaunas zīmes atkal darbojas atslēgas zīme."],
    ["sharp-flat-octave", "G mažora atslēgā ir fis. Vai tas attiecas arī uz fa, kas rakstīts citā oktāvā?", "Jā, ja blakus notij nav vietējas zīmes, kas to maina.", "Atslēgas zīme nosaka šī burta skaņu visās oktāvās."],
    ["down-octave", "Ko nozīmē 8vb zem fragmenta pavadījuma partijā?", "Norādīto fragmentu spēlē vienu oktāvu zemāk nekā uzrakstīts.", "Pēc 8vb līnijas beigām atgriežas pierakstītajā reģistrā."],
    ["bar-rest", "Kāpēc veselās pauzes zīme viena pati 3/4 taktī tomēr nenozīmē četras ceturtdaļas?", "Veselās takts pauzes zīme rāda klusumu visas konkrētās takts garumā.", "3/4 taktī tā šādā lietojumā nozīmē trīs ceturtdaļsitienu klusumu."],
    ["cancel-double-sharp", "Par cik pustoņiem dubultdiēzs paceļ nealterētu noti?", "Par diviem pustoņiem, tātad par vienu veselu toni.", "Fa ar dubultdiēzu vienmērīgā temperācijā skan kā sol, taču pierakstā joprojām ir fa."],
  ]),
];

const durations: Record<number, readonly [string, string]> = {
  1: ["trīsdesmitdivdaļnota", "1/32"], 2: ["sešpadsmitdaļnota", "1/16"],
  3: ["sešpadsmitdaļnota ar punktu", "3/32"], 4: ["astotdaļnota", "1/8"],
  6: ["astotdaļnota ar punktu", "3/16"], 8: ["ceturtdaļnota", "1/4"],
  12: ["ceturtdaļnota ar punktu", "3/8"], 16: ["pusnote", "1/2"],
  24: ["pusnote ar punktu", "3/4"], 32: ["vesela nots", "1"], 48: ["vesela nots ar punktu", "3/2"],
};
const rhythmValues = Object.keys(durations).map(Number).sort((a,b) => b-a);
const meters = [["2/4", 16], ["3/4", 24], ["4/4",32], ["5/4",40], ["3/8",12], ["6/8",24], ["9/8",36], ["12/8",48]] as const;
function durationParts(total: number): number[] {
  const result: number[] = [];
  for (const n of rhythmValues) while (total >= n) { result.push(n); total -= n; }
  return result;
}
const lvNumber = (n: number) => String(Math.round(n * 1000) / 1000).replace(".", ",");
const timings = [48, 60, 72, 80, 90, 96, 120, 144] as const;
const tempoPhrases = [
  [1, "viena ceturtdaļnota"], [2, "divas ceturtdaļnotis"], [3, "trīs ceturtdaļnotis"], [4, "četras ceturtdaļnotis"],
] as const;
const dottedBases = [
  [4, "astotdaļnota"], [8, "ceturtdaļnota"], [16, "pusnote"], [32, "vesela nots"], [64, "dubultvesela nots"],
] as const;
const rhythm = [
  ...meters.flatMap(([meter, total]) => [1,2,3,4,6,8].map((missing) => {
    const parts = durationParts(total - missing);
    return card("Ritms un taktsmērs", `fill-${meter.replace("/", "-")}-${missing}`,
      `Kādas vienas nots ilgums vēl pietrūkst ${meter} taktī? Jau ir: ${parts.map((n) => durations[n][0]).join(" + ")}.`,
      `Pietrūkst ilguma ${durations[missing][1]} no veselas nots: ${durations[missing][0]}.`,
      `Skaitot 1/32 vienībās, visa takts ir ${total}; dotā summa ir ${total - missing}.`);
  })),
  ...timings.flatMap((bpm) => tempoPhrases.map(([n, phrase]) => {
    const total = 60 * n / bpm;
    return card("Ritms un taktsmērs", `timing-${bpm}-${n}`,
      `Metronoms rāda ♩ = ${bpm}. Cik sekundes kopā ilgst ${phrase} nemainīgā tempā?`,
      `Apmēram ${lvNumber(total)} s.`,
      `Vienam ceturtdaļsitienam atbilst 60 ÷ ${bpm} sekundes; kopā rēķina 60 × ${n} ÷ ${bpm}.`);
  })),
  ...dottedBases.flatMap(([base, name]) => {
    const unit = (value: number) => value === 0.5 ? "1/64 no veselas nots" : value % 1 ? `${value * 2}/64 no veselas nots` : `${value}/32 no veselas nots`;
    return textCards("Ritms un taktsmērs", [
      [`dotted-${base}-1`, `Kādu ilgumu dod ${name} ar vienu punktu, ja skaita 1/32 vienībās?`, `${unit(base * 1.5)}.`, `Punkts pamatvērtībai pievieno pusi: ${lvNumber(base)} + ${lvNumber(base / 2)} no 1/32 vienībām.`],
      [`dotted-${base}-2`, `Kādu ilgumu dod ${name} ar diviem punktiem, ja viena vesela nots ir 32 vienības?`, `${unit(base * 1.75)}.`, `Pirmais punkts pievieno pusi, otrais vēl ceturtdaļu no pamatvērtības: ${[base,base/2,base/4].map(lvNumber).join(" + ")} no 1/32 vienībām.`],
      [`dotted-${base}-0`, `Divas ar saiti savienotas vienāda augstuma notis: ${name} un ${durations[base/2][0]}. Kā vienkāršāk pierakstīt tādu pašu kopējo ilgumu ar vienu noti, ja grupējums to ļauj?`, `${name} ar vienu punktu.`, "Punkts pievieno tieši pusi no sākotnējās vērtības. Pareizais pieraksts var būt atkarīgs no vietas taktī."],
      [`dotted-${base}-3`, `Par cik palielinās ilgums, ja ${name} ar vienu punktu iegūst arī otru punktu?`, `Par ${unit(base / 4)}.`, "Otrais punkts pievieno ceturtdaļu no nots sākotnējās vērtības, nevis vēl vienu pusi."],
    ]);
  }),
  ...textCards("Ritms un taktsmērs", [
    ["group-5-8-23", "Kurās astotdaļās liec grupu sākumus 5/8 taktī ar dalījumu 2+3?", "Pirmajā un trešajā astotdaļā.", "Skaiti 1–2 | 1–2–3; otrā grupa sākas aiz pirmajām divām."],
    ["group-5-8-32", "Cik grupu un cik astotdaļu katrā ir 5/8 taktī ar dalījumu 3+2?", "Divas: vispirms trīs, pēc tam divas astotdaļas.", "Grupu sākumi ir pirmā un ceturtā astotdaļa."],
    ["group-7-8", "Uz kurām astotdaļām sākas katra grupa 7/8 modelī 2+2+3?", "Uz pirmās, trešās un piektās astotdaļas.", "Divas īsākas grupas veido 4 astotdaļas; pēdējai paliek 3."],
    ["group-7-8-first-long", "Kura grupa ir garākā 7/8 modelī 3+2+2, un cik astotdaļu tajā ir?", "Pirmā grupa, trīs astotdaļas.", "Pēc tām seko divas divdaļīgas grupas; kopā 3+2+2=7."],
    ["eighth-triplet-units", "Trīs vienādas astotdaļu trioles notis aizņem vienu ceturtdaļsitienu. Cik sitiena aizņem viena?", "Vienu trešdaļu sitiena.", "Viena parasta astotdaļa aizņem pusi sitiena, bet triole sadala sitienu trijās daļās."],
    ["triplet-two-notes", "Ceturtdaļsitienā no astotdaļu trioles izskan divas notis, trešās vietā ir pauze. Cik sitiena skan notis?", "Divas trešdaļas sitiena.", "Katra no trim vienādām daļām aizņem 1/3; pauze aizņem atlikušo 1/3."],
    ["quarter-triplet-units", "Ceturtdaļnošu triole aizņem pusnoti. Cik parastu ceturtdaļsitienu ilgst viena trioles nots?", "Divas trešdaļas ceturtdaļsitiena.", "Pusnote ir divi ceturtdaļsitieni; 2 ÷ 3 = 2/3."],
    ["sixteenth-triplet", "Cik sešpadsmitdaļu trioles nošu ietilpst vienā ceturtdaļsitienā, ja viena triole aizņem astotdaļnoti?", "Sešas.", "Ceturtdaļā ir divas astotdaļas, katrā grupā trīs trioles notis."],
    ["duplet", "6/8 taktī divas vienādas astotdaļu duoles notis aizpilda vienu punktētas ceturtdaļas sitienu. Cik tādu nošu būtu divos sitienos?", "Četras.", "Duple katru lielo sitienu sadala divās, nevis parastajās trīs daļās."],
    ["mixed-division", "Ja viena roka ceturtdaļsitienu dala divās astotdaļās, otra trijās vienādās trioles daļās, kad sitiena iekšienē abas rokas satiekas?", "Tikai uz sitiena sākuma; nākamā sakritība ir jau nākamā sitiena sākums.", "Sadalot sešās daļās, duoles sākumi ir 0 un 3, trioles – 0, 2 un 4."],
    ["takeoff", "Ja 4/4 takts sākumā ir viena astotdaļas priekšskaņa, cik ceturtdaļsitienu tā ilgst?", "Pusi ceturtdaļsitiena.", "Priekštakts nesatur visas parastās takts vērtības."],
    ["offbeat-entry", "4/4 atskaņojumā skaiti «viens un divi un…». Kur skan nots, kas sākas uz pirmā «un»?", "Starp pirmo un otro sitienu, uz pirmā sitiena otrās astotdaļas.", "Tas ir vājais astotdaļas moments, nevis otrais sitiens."],
    ["cross-beat-tie", "Kā ritmiski izpilda astotdaļu uz pirmā «un», kas ar saiti savienota ar otrā sitiena ceturtdaļu?", "Skaņa sākas starp sitieniem un turpinās cauri otrajam sitienam bez jauna uzbrukuma.", "Vispirms 1/2 sitiena, pēc tam vēl viens; kopējais ilgums ir 1 1/2 sitiena."],
    ["each-bar", "Cik lielo grupu kopā ir divās ierasti dalītās 12/8 taktīs?", "Astoņas grupas.", "Parasti takts dalās 3+3+3+3 astotdaļās; četras lielās grupas katrā taktī."],
    ["same-length-meter", "Vai 3/4 takts un 6/8 takts ir vienādi garas, ja astotdaļnots abās ilgst tikpat?", "Jā, abās ir sešu astotdaļnotu ilgums.", "Atšķiras grupējums: parastā 3/4 ir 2+2+2, bet 6/8 – 3+3."],
    ["compound-beat-space", "6/8 diriģents dod divus lielos sitienus. Uz kuru astotdaļu sākas otrais?", "Uz ceturtās.", "Pirmajā lielajā sitienā ir 1.–3., otrajā 4.–6. astotdaļa."],
    ["not-beat-count", "Cik lielo sitienu parasta 9/8 takts satur, ja katrs ir punktēta ceturtdaļnota?", "Trīs.", "Katrā lielajā sitienā ir trīs astotdaļas, tāpēc 9 ÷ 3 = 3."],
    ["metronome-dotted", "Metronoms rāda punktētu ceturtdaļnoti = 60. Cik ilga ir viena astotdaļnota?", "Viena trešdaļa sekundes.", "Viena lielā sitiena ilgums ir 1 s; tajā ietilpst trīs astotdaļnotis."],
    ["beat-equals-beat", "Ja no ♩ = 80 pāriet uz pusnoti = 80, vai parastas ceturtdaļnotis kļūst ātrākas?", "Jā, tās ir divreiz ātrākas.", "Kad pusnote ilgst vienu metronoma sitienu, ceturtdaļnota aizņem pusi no tā."],
    ["measures-duration", "Ar tempu ♩ = 120 cik sekundes kopā ilgst piecas 4/4 taktis bez papildu paturējumiem?", "Desmit sekundes.", "Piecas reizes četri sitieni ir 20. Katram sitienam pie 120 sitieniem minūtē atbilst 0,5 s."],
  ]),
];

const roots = [key("C"), key("D"), key("E", -1), key("F"), key("G"), key("A"), key("H", -1), key("H")] as const;
const intervals = [
  ["m2", "maza sekunda", 2, 1], ["l2", "liela sekunda", 2, 2],
  ["m3", "maza terca", 3, 3], ["l3", "liela terca", 3, 4],
  ["pm4", "pamazināta kvarta", 4, 4], ["t4", "tīra kvarta", 4, 5],
  ["pl4", "palielināta kvarta", 4, 6], ["pm5", "pamazināta kvinta", 5, 6],
  ["t5", "tīra kvinta", 5, 7], ["m6", "maza seksta", 6, 8],
  ["l7", "liela septīma", 7, 11],
] as const;
const intervalBuilds = [
  ["t8", "tīru oktāvu", 8, 12, 1, [key("C"), key("E"), key("F",1), key("H",-1)]],
  ["m7", "mazu septīmu", 7, 10, 1, [key("D"), key("G"), key("H"), key("E",-1)]],
  ["l6", "lielu sekstu", 6, 9, 1, [key("D"), key("A"), key("F"), key("H",-1)]],
  ["l3", "lielu tercu", 3, 4, -1, [key("G"), key("E"), key("F",1), key("H",-1)]],
  ["m3", "mazu tercu", 3, 3, -1, [key("D"), key("C"), key("G"), key("H")]],
  ["t5", "tīru kvintu", 5, 7, -1, [key("D"), key("C"), key("G"), key("H",-1)]],
] as const;
const intervalCards = [
  ...roots.flatMap((root) => intervals.map(([id, name, size, semitones]) => {
    const target = spell(root, size - 1, semitones);
    return card("Intervāli", `interval-${pid(root)}-${id}`,
      `Nosauc rakstīto intervālu ${display(root)}–${display(target)} augšup (vienkāršu, ne lielāku par oktāvu).`,
      `${name} (${id}).`,
      `Skaitot nosaukumus kopā ar abām galējām skaņām, iegūst ${size} pakāpes; skan ${semitones} ${semitones===1 ? "pustonis" : "pustoņi"}.`);
  })),
  ...intervalBuilds.flatMap(([id, name, size, semitones, direction, bases]) => bases.map((root) => {
    const target = spell(root, (size - 1) * direction, semitones * direction);
    return card("Intervāli", `build-${pid(root)}-${id}-${direction > 0 ? "up" : "down"}`,
      `No ${display(root)} uzbūvē ${name} (${id}) ${direction > 0 ? "augšup" : "lejup"}. Nosauc otru skaņu.`,
      `Otra skaņa ir ${display(target)}.`,
      `Vispirms saskaiti ${size} pakāpes ar abām galējām skaņām, pēc tam pielāgo otro skaņu, lai attālums būtu ${semitones} pustoņi.`);
  })),
  ...textCards("Intervāli", [
    ["spell-different", "Kāpēc augšupejošie C–Dis un C–Es nav vienādi rakstīti intervāli, lai gan uz klavierēm skan vienādi?", "C–Dis ir palielināta sekunda (pl2), bet C–Es ir maza terca (m3).", "Do–re ir divas diatoniskās pakāpes, do–mi ir trīs; abiem piemēriem kopā ir trīs pustoņi."],
    ["invert-m7", "Kāds intervāls veidojas pēc mazas septīmas apvēršanas oktāvas robežās?", "Liela sekunda (l2).", "7 + 2 = 9; mazais intervāls kļūst par lielo. Attālums mainās no 10 uz 2 pustoņiem."],
    ["invert-pl2", "Apvērs palielinātu sekundu (pl2) oktāvas robežās. Ko iegūsti?", "Pamazinātu septīmu (pm7).", "2 + 7 = 9; palielināts intervāls apvērsumā kļūst pamazināts."],
    ["invert-pm4", "Apvērs pamazinātu kvartu (pm4) oktāvas robežās. Kāds būs rakstītais intervāls?", "Palielināta kvinta (pl5).", "4 + 5 = 9; 4 pustoņu attālumam oktāvā pietrūkst 8 pustoņu."],
    ["compound-m10", "C4–Es5 augšup: kas ir šis saliktais intervāls, ja sākums ir pirmās oktāvas do?", "Maza decima.", "Nots Es5 ir oktāvu augstāk par Es4; tīrai oktāvai pievienota maza terca."],
    ["compound-m9", "Kāds saliktais intervāls ir E4–F5 augšup?", "Maza nona.", "E4–F4 ir maza sekunda, tāpēc papildus oktāva dod mazu nonu ar 13 pustoņiem."],
    ["fifth-sixth", "Kāpēc C–As agrīnā harmonijas uzdevumā neraksta kā C–Gis, ja ir domāta maza seksta?", "As rakstītais burts dod sešas pakāpes no C; Gis dod piecas.", "Uz klavierēm As un Gis skan vienādi, bet C–Gis rakstiski ir palielināta kvinta."],
    ["unison-octave", "Vai C4–C4 un C4–C5 ir vienāda intervāla izmērs?", "Nē: C4–C4 ir tīra prīma (t1), C4–C5 ir tīra oktāva (t8).", "Pirmajā gadījumā ir 0 pustoņu, otrajā – 12 pustoņi."],
  ]),
];

const majorPattern = [0,2,4,5,7,9,11,12] as const;
const minorNatural = [0,2,3,5,7,8,10,12] as const;
const minorHarmonic = [0,2,3,5,7,8,11,12] as const;
const minorMelodic = [0,2,3,5,7,9,11,12] as const;
const pitchScale = (root: Pitch, pattern: readonly number[]) => pattern.map((semi, index) => spell(root, index, semi));
const majorRoots = [key("C"), key("G"), key("D"), key("A"), key("E"), key("H"), key("F",1), key("F"), key("H",-1), key("E",-1), key("A",-1), key("D",-1)] as const;
const orderSharps: readonly number[] = [3,0,4,1,5,2,6];
const orderFlats = [...orderSharps].reverse();
function signature(notes: readonly Pitch[]) {
  const signs = notes.slice(0,7).filter((n) => n.accidental !== 0);
  if (!signs.length) return "Atslēgas zīmju nav.";
  const order = signs[0].accidental > 0 ? orderSharps : orderFlats;
  const noteList = [...signs].sort((a,b) => order.indexOf(a.letter) - order.indexOf(b.letter));
  return `Atslēgas zīmes: ${noteList.map(display).join(", ")}.`;
}
const scaleCards = [
  ...majorRoots.flatMap((root) => {
    const notes = pitchScale(root, majorPattern);
    const tonic = display(root);
    const fmt = pid(root);
    return textCards("Skaņkārtas", [
      [`major-${fmt}-scale`, `Uzraksti ${tonic} mažora gammu augšup, nosaucot arī augšējo toniku.`, `${displayRun(notes)}.`, "Dabiskā mažora soļi pustoņos: 2–2–1–2–2–2–1."],
      [`major-${fmt}-signature`, `Kuras atslēgas zīmes ir ${tonic} mažorā?`, signature(notes), "Pārbaude: atslēgas zīmes nodrošina dabiskā mažora intervālu kārtību; raksti tās ierastajā secībā."],
      [`major-${fmt}-leading`, `Nosauc ievadtoni ${tonic} mažorā un tā parasto virzienu pie noslēguma.`, `${display(notes[6])} parasti iet uz augšu uz ${tonic}.`, "Mažorā VII un augšējā I pakāpe ir pustoni atstatus."],
      [`major-${fmt}-relative`, `Kurš ir ${tonic} mažora paralēlais dabiskais minors ar tādām pašām atslēgas zīmēm?`, `${display(notes[5])} minors.`, "Sāc no mažora VI pakāpes un izmanto tās pašas atslēgas zīmes."],
      [`major-${fmt}-third-sixth`, `Kuras skaņas ir ${tonic} mažora III un VI pakāpe?`, `III: ${display(notes[2])}; VI: ${display(notes[5])}.`, `Saskaiti pakāpes augšup secībā ${displayRun(notes)}.`],
      [`major-${fmt}-semitones`, `Starp kuriem blakus esošu skaņu pāriem ${tonic} mažorā ir gammas pustoņi?`, `${display(notes[2])}–${display(notes[3])} un ${display(notes[6])}–${display(notes[7])}.`, "Tie ir III–IV un VII–I."],
    ]);
  }),
  ...majorRoots.flatMap((majorRoot) => {
    const root = spell(majorRoot, 5, 9);
    const tonic = display(root); const fmt = pid(root);
    const notes = pitchScale(root, minorNatural);
    const harmonic = pitchScale(root, minorHarmonic);
    const melodic = pitchScale(root, minorMelodic);
    return textCards("Skaņkārtas", [
      [`minor-${fmt}-natural`, `Uzraksti ${tonic} dabiskā minora gammu augšup līdz oktāvai.`, `${displayRun(notes)}.`, "Dabiskā minora soļi pustoņos: 2–1–2–2–1–2–2."],
      [`minor-${fmt}-harmonic`, `Uzraksti ${tonic} harmoniskā minora gammu augšup līdz oktāvai.`, `${displayRun(harmonic)}.`, `Salīdzinot ar dabisko minoru, VII pakāpe ir paaugstināta: ${display(notes[6])} kļūst par ${display(harmonic[6])}.`],
      [`minor-${fmt}-melodic`, `Uzraksti ${tonic} melodisko minoru augšup klasiskās mūzikas skolas variantā.`, `${displayRun(melodic)}.`, `Salīdzinot ar dabisko minoru, paaugstini VI līdz ${display(melodic[5])} un VII līdz ${display(melodic[6])}. Tradicionāli lejup atjauno dabisko minoru.`],
      [`minor-${fmt}-leading-distance`, `Starp kurām divām skaņām ${tonic} harmoniskajā minorā ir palielināta sekunda?`, `Starp ${display(harmonic[5])} un ${display(harmonic[6])}.`, "No VI līdz paaugstinātajai VII pakāpei ir trīs pustoņi un divi nošu pamatnosaukumi."],
    ]);
  }),
  ...textCards("Skaņkārtas", [
    ["mode-dorian-d", "Kas atšķir D dorisko skaņkārtu no D dabiskā minora?", "Doriskajā sestā pakāpe ir H, nevis B.", "D doriskā: D–E–F–G–A–H–C–D."],
    ["mode-phrygian", "Kura pakāpe E frīģiskajā skaņkārtā atšķiras no E dabiskā minora?", "II pakāpe: F, nevis Fis.", "Šajā skaņkārtā jau pirmais solis E–F ir pustonis."],
    ["mode-lydian", "Kura pakāpe F līdiskajā skaņkārtā atšķiras no F mažora?", "IV pakāpe: H, nevis B.", "Līdiskajā skaņkārtā ir paaugstināta IV pakāpe salīdzinājumā ar mažoru."],
    ["mode-mixolydian", "Kura pakāpe G miksolīdiskajā skaņkārtā atšķiras no G mažora?", "VII pakāpe: F, nevis Fis.", "No F līdz G ir vesels tonis; tas nav mažora pustonis līdz tonikai."],
    ["mode-locrian", "Kuras divas pakāpes H lokriskajā skaņkārtā ir zemākas nekā H dabiskajā minorā?", "II un V: C (nevis Cis) un F (nevis Fis).", "H–F ir pamazināta kvinta, kas atšķir lokrisko pamattrijskani no dabiskā minora tonikas."],
    ["pentatonic-minor", "Nosauc A minora pentatonikas piecas atšķirīgās skaņas.", "A–C–D–E–G.", "Izmanto dabiskā minora I, III, IV, V un VII pakāpi."],
    ["pentatonic-major", "Nosauc G mažora pentatonikas piecas atšķirīgās skaņas.", "G–A–H–D–E.", "No dabiskā mažora izvēlas I, II, III, V un VI pakāpi."],
    ["whole-tone", "C veselo toņu skaņkārtā bez pēdējās oktāvas ir sešas atšķirīgas skaņas. Kāpēc nevar iegūt septiņas?", "Oktāvā ir 12 pustoņi, un katrs solis ir divi. Pēc sešiem vienādiem soļiem atgriežas pie C citā oktāvā.", "Viens iespējamais pieraksts: C–D–E–Fis–Gis–B–C."],
  ]),
];

const triads = [
  ["major","mažora trijskani","liela terca, tīra kvinta",[0,4,7]],
  ["minor","minora trijskani","maza terca, tīra kvinta",[0,3,7]],
  ["dim","pamazinātu trijskani","maza terca, pamazināta kvinta",[0,3,6]],
  ["aug","palielinātu trijskani","liela terca, palielināta kvinta",[0,4,8]],
] as const;
const sevenths = [
  ["maj7","mažora septakordu ar lielu septīmu","mažora trijskanis ar lielu septīmu",[0,4,7,11]],
  ["dom7","dominantes tipa septakordu","mažora trijskanis ar mazu septīmu",[0,4,7,10]],
  ["min7","minora septakordu ar mazu septīmu","minora trijskanis ar mazu septīmu",[0,3,7,10]],
  ["dim7","pilnīgi pamazinātu septakordu","pamazināts trijskanis ar pamazinātu septīmu",[0,3,6,9]],
] as const;
function buildChord(root: Pitch, quality: readonly number[]) {
  return quality.map((distance, index) => spell(root, index * 2, distance));
}
const inversions = [
  ["six", "mažora trijskanim", [0,4,7], 1, "sekstakords (6)"],
  ["six-four", "minora trijskanim", [0,3,7], 2, "kvartsekstakords (64)"],
  ["four-three", "dominantes tipa septakordam", [0,4,7,10], 2, "terckvartakords (43)"],
  ["two", "dominantes tipa septakordam", [0,4,7,10], 3, "sekundakords (2)"],
] as const;
const chordCards = [
  ...roots.flatMap((root) => [...triads, ...sevenths].map(([id, name, rule, pattern]) => {
    const notes = buildChord(root, pattern);
    return card("Akordi", `build-chord-${pid(root)}-${id}`, `No ${display(root)} uzbūvē ${name} pamatstāvoklī; nosauc visas skaņas.`,
      `${displayRun(notes)}.`, `Uzbūve no pamatskaņas: ${rule}. Burtu virkni izvēlies pa tercām.`);
  })),
  ...roots.flatMap((root) => inversions.map(([id, name, pattern, bassIndex, answer]) => {
    const notes = buildChord(root, pattern);
    const sorted = [...notes.slice(bassIndex), ...notes.slice(0,bassIndex)];
    const bassName = ["pamatskaņa","terca","kvinta","septīma"][bassIndex];
    return card("Akordi", `inversion-${pid(root)}-${id}`,
      `Kurš apvērsums ir ${name} no ${display(root)}, ja basā ir ${display(notes[bassIndex])}?`,
      `${answer}.`,
      `Basā ir akorda ${bassName}; viens iespējamais izkārtojums no basa: ${displayRun(sorted)}.`);
  })),
  ...textCards("Akordi", [
    ["bass-not-root", "Akorda skaņas no basa ir C–E–A. Kura ir tā pamatskaņa, saliekot skaņas pa tercām?", "A: šis ir A minora trijskanis ar C basā.", "Pamatstāvoklis ir A–C–E; izkārtojums no C dod pirmo apvērsumu."],
    ["invert-f-major", "Skan A–C–F un A ir zemākā nots. Kāds akords un apvērsums tas ir?", "F mažora trijskaņa pirmais apvērsums jeb sekstakords.", "Pa tercām saliktais akords ir F–A–C; basā ir terca A."],
    ["invert-d-minor", "Skan A–D–F ar A basā. Kāds ir akords?", "D minora trijskaņa otrais apvērsums jeb kvartsekstakords.", "Pamatskaņa ir D (D–F–A); A ir akorda kvinta."],
    ["g7-bass-b", "G7 skaņas ir G–H–D–F. Kāds apvērsums, ja basā skan H?", "Pirmais apvērsums: kvintsekstakords (65).", "H ir akorda terca; sastāvā joprojām ir visas četras G7 skaņas."],
    ["half-dim-example", "Kāds septakords ir H–D–F–A un pēc kā to nosaka?", "Puspamazināts septakords.", "Apakšā ir pamazināts trijskanis H–D–F, bet līdz A no H ir maza septīma."],
    ["fully-dim-example", "Kā vienu skaņu mainīt akordā H–D–F–A, lai rastos pilnīgi pamazināts septakords?", "Pazemini A līdz As.", "H–D–F–As veido trīs secīgas mazas tercas un pamazinātu septīmu starp galējām skaņām."],
    ["voicing-root", "C–G–E no basa nav salikts pa tercām. Vai tas tādēļ ir apvērsts C mažora trijskanis?", "Nē, tas paliek pamatstāvoklī.", "Apvērsumu nosaka basa skaņa C (pamatskaņa), nevis balsu izkārtojums virs tās."],
    ["spacing", "Kāpēc C–G–E–C un C–E–G–C var attēlot vienu un to pašu harmoniju?", "Abos ir C mažora trijskanis ar C basā un dubultotu C.", "Atšķiras skaņu izkārtojums, nevis akorda nosaukums."],
    ["triad-color", "No C–E–G iegūsti C minora trijskani, mainot tikai vienu noti. Kuru?", "E pazemini līdz Es.", "C–Es–G: minora trijskaņa terca ir maza, bet kvinta paliek tīra."],
    ["triad-flatten-fifth", "A–C–E pārveido par pamazinātu trijskani no A. Kuru skaņu maina?", "E pazemina līdz Es.", "A–C–Es veido divas mazas tercas, ārējās skaņas – pamazinātu kvintu."],
    ["triad-raise-fifth", "G–H–D pārveido par palielinātu trijskani, pamatnoti un tercu nemainot.", "D paaugstini līdz Dis.", "G–H–Dis veido divas lielas tercas."],
    ["sus", "Ko C sus4 simbolā aizstāj fa (F)?", "Fa aizstāj akorda tercu mi (E).", "C sus4 skaņas ir C–F–G; šo akordu pēc tercas nevar saukt par mažora vai minora trijskani."],
    ["sus2", "Kuras skaņas ir D sus2 akordā?", "D–E–A.", "Pie pamatskaņas un kvintas pievieno lielo sekundu, nevis tercu."],
    ["add9", "Ar ko Dadd9 praktiski atšķiras no Dsus2?", "Dadd9 saglabā tercu Fis; Dsus2 to aizstāj ar E.", "Dadd9 skaņu kopa: D–Fis–A–E. Dsus2: D–E–A."],
    ["minor-maj7", "Kādas skaņas veido A minora trijskani ar lielo septīmu?", "A–C–E–Gis.", "A–C–E ir minora trijskanis; A–Gis ir liela septīma."],
    ["d7-quality", "C7 var rakstīt arī ārpus tonikas F. Ko simbols C7 vienmēr nosaka, bet ko vēl nenosaka?", "Tas nosaka mažora trijskani ar mazu septīmu, bet pats par sevi nenosaka funkciju.", "C–E–G–B ir skaņu kopa; vai tā ir dominance, jāizlemj pēc tonalitātes un harmoniskās secības."],
    ["slash-chord", "Ko pasaka simbols D/Fis?", "D mažora trijskanis, kur basā jābūt Fis.", "Fis ir akorda terca, tāpēc tas ir pirmais apvērsums."],
    ["slash-nonchord", "Vai katrs akords ar slīpsvītru ir klasiskās harmonijas apvērsums? Apskati C/D.", "Nē. C/D nozīmē C mažora trijskani virs D basa, kas nepieder C trijskanim.", "Par trijskaņa apvērsumu runā, ja basā ir kāda paša akorda skaņa."],
    ["hidden-root", "Basa skaņa ir D, bet pārējās ir F un H. Kurš akorda pamattonis jāatrod, pārrakstot secīgi pa tercām?", "Pamatskaņa ir H.", "H–D–F veido pamazinātu trijskani; D basā dod pirmo apvērsumu."],
    ["seventh-no-extension", "No G–H–D iegūsti dominantes tipa septakordu nemainot esošās notis. Ko pievieno?", "F.", "G–F ir maza septīma; Fis dotu lielu septīmu, nevis G7."],
  ]),
];

const harmonicMajor = majorRoots.filter((p) => !["fs", "df"].includes(pid(p)));
const harmonicMinorParents = [key("C"),key("G"),key("D"),key("A"),key("E"),key("F"),key("H",-1),key("E",-1)] as const;
const harmonyCards = [
  ...harmonicMajor.flatMap((root) => {
    const n = pitchScale(root, majorPattern);
    const t = display(root);
    const fmt = pid(root);
    const dom7 = buildChord(n[4], [0,4,7,10]);
    return textCards("Harmonija", [
      [`function-${fmt}-tonic1`, `${t} mažora I pakāpes trijskanim pirmajā apvērsumā kura skaņa ir basā, un kāda ir funkcija?`, `Basā ir ${display(n[2])}; tā ir tonika pirmajā apvērsumā (T6).`, `Pamatstāvokļa trijskanis ir ${displayRun([n[0],n[2],n[4]])}.`],
      [`function-${fmt}-subdom`, `Kuras skaņas dod ${t} mažora subdominantes trijskanis pamatstāvoklī?`, `${displayRun([n[3],n[5],n[7]])}.`, "Liec tercas virs IV pakāpes: IV–VI–I."],
      [`function-${fmt}-dominant7`, `Saliec ${t} mažora D7 skaņas no pamatskaņas uz augšu pa tercām.`, `${displayRun(dom7)}.`, "Uz V pakāpes secīgi virs cita cita sakārto V, VII, II un IV pakāpi."],
      [`function-${fmt}-dominant43`, `${t} mažorā D7 basā ielikta ${display(dom7[2])}. Kāds apzīmējums jālieto?`, "D43 jeb dominantes terckvartakords.", `${display(dom7[2])} ir V pakāpes septakorda kvinta, kas šajā tonalitātē ir II pakāpe.`],
      [`resolve-${fmt}-dominant`, `Kā tipiski uz toniku atrisinās D7 terca ${display(dom7[1])} un septīma ${display(dom7[3])} ${t} mažorā?`, `${display(dom7[1])} → ${t} augšup; ${display(dom7[3])} → ${display(n[2])} lejup.`, "Ievadtonis (VII) tiecas pie I, bet dominantes septīma (IV) virzās pie III."],
      [`cadence-${fmt}-dominant-to-tonic`, `Frāzes noslēgumā ${t} mažorā pēc ${display(n[4])} mažora trijskaņa skan ${t} mažora trijskanis. Kāda ir virzība?`, "D–T (V–I): autentiskas kadences pamatvirzība.", "Par precīzāku kadences paveidu spriež arī pēc apvērsumiem, soprāna un formas konteksta."],
    ]);
  }),
  ...harmonicMinorParents.flatMap((majorRoot) => {
    const root = spell(majorRoot, 5, 9);
    const n = pitchScale(root, minorHarmonic);
    const low = pitchScale(root, minorNatural);
    const t = display(root);
    const fmt = pid(root);
    return textCards("Harmonija", [
      [`minor-func-${fmt}-fourth`, `Kuras skaņas satur minora subdominantes trijskanis (s) ${t} minorā?`, `${displayRun([n[3],n[5],n[7]])}.`, "IV–VI–I trijskanis dabiskajā un harmoniskajā minorā ir minora trijskanis."],
      [`minor-func-${fmt}-v7`, `Nosauc D7 skaņas ${t} harmoniskajā minorā.`, `${displayRun([n[4],n[6],n[1],n[3]])}.`, `Lai iegūtu lielu tercu no V pakāpes, VII pakāpe ir paaugstināta no ${display(low[6])} līdz ${display(n[6])}.`],
      [`minor-func-${fmt}-leadingtriad`, `Kādas skaņas veido VII pakāpes trijskani ${t} harmoniskajā minorā?`, `${displayRun([n[6],n[1],n[3]])}; tas ir pamazināts trijskanis.`, "Divas mazas tercas veido pamazinātu kvintu starp akorda pamatskaņu un kvintu."],
      [`minor-func-${fmt}-dominant-diff`, `Kura skaņa mainās V pakāpes trijskanī, pārejot no ${t} dabiskā uz harmonisko minoru?`, `${display(low[6])} kļūst par ${display(n[6])}; mainās akorda terca.`, `Dabiskajā minorā V trijskanis ir ${displayRun([low[4],low[6],low[1]])}; harmoniskajā — ${displayRun([n[4],n[6],n[1]])}.`],
    ]);
  }),
  ...textCards("Harmonija", [
    ["secondary-d", "C mažorā frāzē parādās D7 ar Fis, un tas atrisinās G mažora trijskanī. Kā to var skaidrot?", "D7 darbojas kā dominantes dominante (DD jeb V7/V).", "Fis ir īslaicīgais ievadtonis uz G; ar vienu šādu virzību vien nepietiek, lai pierādītu modulāciju."],
    ["pedal", "Bass tur G, kamēr virs tā vairākkārt mainās harmonija, brīžiem radot disonansi. Kas tas var būt?", "Dominantes ērģeļpunkts, ja tonika ir C.", "Noturēta basa skaņa var palikt arī brīdī, kad tā nav pašreizējā virsējā akorda skaņa."],
  ]),
];

export const curriculumFlashcards: readonly CurriculumCard[] = [
  ...notation,
  ...rhythm,
  ...intervalCards,
  ...scaleCards,
  ...chordCards,
  ...harmonyCards,
  ...repertoireFlashcards,
];
