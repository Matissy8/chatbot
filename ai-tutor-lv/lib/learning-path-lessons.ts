import { subjects, moduleKey } from "./learning-path-curriculum";
import { theoryExtra } from "./learning-path-theory-extra";
import { solfegeExtra } from "./learning-path-solfege-extra";
import { historyExtra } from "./learning-path-history-extra";
import { middleTheory, middleSolfege } from "./learning-path-middle";
import { middleHistory } from "./learning-path-middle-history";
import { highTheory, highSolfege } from "./learning-path-high-music";
import { highHarmony } from "./learning-path-high-harmony";
import { highForm, highInstrumentation } from "./learning-path-high-form-instruments";
import { highHistory } from "./learning-path-high-history";

export type Tone = { midi: number; at: number; duration: number; wave?: 'sine'|'triangle'|'square'; gain?: number };
export type Question = { id: string; skill: string; prompt: string; options: string[]; answer: string; feedback: string; audio?: Tone[]; staffStep?: number; rhythm?: string[]; meter?: string; inputKind?: 'number' };
export type Lesson = { theory: string[]; practice: Question[]; check: Question[]; retry: Question[] };

function q(id: string, skill: string, prompt: string, answer: string, wrong: string[], feedback: string, audio?: Tone[]): Question {
  return { id, skill, prompt, answer, options: [answer, ...wrong], feedback, ...(audio ? { audio } : {}) };
}
function tones(notes: number[], interval = 0.6): Tone[] {
  return notes.map((midi, i) => ({ midi, at: i * interval, duration: Math.min(0.35, interval * 0.6) }));
}
function pitch(id: string, skill: string, a: number, b: number, prompt = "Kāda ir otrā skaņa, salīdzinot ar pirmo?") {
  const answer = b > a ? "Augstāka" : b < a ? "Zemāka" : "Tāda pati";
  return q(id, skill, prompt, answer, ["Augstāka", "Zemāka", "Tāda pati"].filter(v => v !== answer),
    answer === "Tāda pati" ? "Abām skaņām ir vienāds augstums." : "Otrā skaņa ir " + answer.toLowerCase() + " par pirmo.", tones([a, b]));
}
function pulseCount(id: string, skill: string, count: number, interval: number) {
  return q(id, skill, "Cik vienmērīgus sitienus dzirdi?", String(count),
    [count - 1, count + 1, count + 2].map(String), "Šajā piemērā bija " + count + " sitieni. Skaiti katru pēc kārtas.", tones(Array(count).fill(76), interval));
}
function evenly(id: string, skill: string, times: number[]) {
  const equal = times.slice(1).every((v, i) => Math.abs((v - times[i]) - (times[1] - times[0])) < 0.001);
  return q(id, skill, "Vai skaņas atkārtojas vienmērīgā pulsā?", equal ? "Jā" : "Nē", [equal ? "Nē" : "Jā"],
    equal ? "Starp sitieniem ir vienādi laika intervāli." : "Starp dažiem sitieniem ir atšķirīgs laika intervāls.", times.map(at => ({ midi: 76, at, duration: 0.12 })));
}
function tempo(id: string, skill: string, a: number, b: number) {
  const sample = [...tones([76, 76, 76, 76], a), ...tones([76, 76, 76, 76], b).map(t => ({...t, at: t.at + 3*a + 0.9}))];
  const answer = b < a ? "Otrais" : "Pirmais";
  return q(id, skill, "Noklausies divas sitienu grupas. Kura ir ātrāka?", answer, [answer === "Otrais" ? "Pirmais" : "Otrais"], "Ātrākā tempā starp vienmērīgiem sitieniem ir īsāks laiks.", sample);
}
const p = (id: string, skill: string, prompt: string, answer: string, wrong: string[], feedback: string) => q(id, skill, prompt, answer, wrong, feedback);
const noteNames = ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"];
function nextNote(id: string, skill: string, note: number, direction: 1|-1) {
  const after = noteNames[(note+direction+7)%7];
  return p(id, skill, "Kura pamatskaņa ir " + (direction === 1 ? "nākamā augšup" : "nākamā lejup") + " pēc " + noteNames[note] + "?", after,
    [2,3,4].map(n => noteNames[(note+direction*n+7)%7]), "Secība augšup: Do, Re, Mi, Fa, Sol, La, Si, Do. Lejup tā ir pretēja.");
}
function letter(id: string, skill: string, name: string, answer: string, wrong: string[]) {
  return p(id,skill,"Kā burtiem apzīmē " + name + "?",answer,wrong,"Latvijas mūzikas skolu apzīmējumi: C–Do, D–Re, E–Mi, F–Fa, G–Sol, A–La, H–Si.");
}
function staff(id: string, skill: string, prompt: string, answer: string, wrong: string[]) {
  const q = p(id,skill,prompt,answer,wrong,"Vijoles atslēgā piecas līnijas no apakšas: Mi, Sol, Si, Re, Fa. Starp līnijām: Fa, La, Do, Mi.");
  const steps: Record<string,number> = {p3:0,p4:1,c3:6,c4:3,r3:4,r4:5};
  return steps[id] === undefined ? q : {...q,prompt:"Kura skaņa attēlota uz līnijkopas vijoles atslēgā?",staffStep:steps[id]};
}
function variants(theory:string[], practice: Question[], check: Question[], retry: Question[]):Lesson { return { theory, practice, check, retry }; }
export const lessons: Record<string, Lesson> = {
  ...theoryExtra, ...solfegeExtra, ...historyExtra, ...middleTheory, ...middleSolfege, ...middleHistory, ...highTheory, ...highSolfege, ...highHarmony, ...highForm, ...highInstrumentation, ...highHistory,
  "solfedzo:pitch": variants(
    ["Skaņas var būt augstas vai zemas. Klausies divas skaņas pēc kārtas un pamanīsi, vai otrā ir augstāka, zemāka vai tieši tāda pati.", "Vispirms trenējies ar atšķirīgiem attālumiem starp skaņām. Beigās būs jauni piemēri bez pareizās atbildes priekšā."],
    [pitch("p1","up-wide",60,72),pitch("p2","down-wide",72,60),pitch("p3","same",64,64),pitch("p4","up-close",65,67),pitch("p5","down-close",67,65)],
    [pitch("c1","up-wide",62,69),pitch("c2","down-wide",77,69),pitch("c3","same",60,60),pitch("c4","up-close",69,70),pitch("c5","down-close",64,63)],
    [pitch("r1","up-wide",57,69),pitch("r2","down-wide",74,65),pitch("r3","same",67,67),pitch("r4","up-close",62,63),pitch("r5","down-close",72,70)]),
  "solfedzo:pulse": variants(
    ["Pulss ir regulāra kustība mūzikā, līdzīga vienmērīgiem soļiem. Ritms var mainīties, kamēr pulsa sitieni paliek vienādā attālumā.", "Temps norāda pulsa ātrumu. Šajā uzdevumā klausīsimies, skaitīsim un salīdzināsim; ritma izpildījuma pārbaude vēlāk būs atsevišķa."],
    [pulseCount("p1","count-small",3,.6),pulseCount("p2","count-larger",5,.5),evenly("p3","regular",[0,.5,1,1.5]),evenly("p4","irregular",[0,.4,1.1,1.5]),tempo("p5","tempo",.65,.35)],
    [pulseCount("c1","count-small",4,.7),pulseCount("c2","count-larger",6,.45),evenly("c3","regular",[0,.7,1.4,2.1]),evenly("c4","irregular",[0,.55,.8,1.4]),tempo("c5","tempo",.35,.65)],
    [pulseCount("r1","count-small",2,.5),pulseCount("r2","count-larger",7,.4),evenly("r3","regular",[0,.6,1.2,1.8]),evenly("r4","irregular",[0,.25,.85,1.1]),tempo("r5","tempo",.6,.4)]),
  "theory:notes": variants(
    ["Mūzikas pamatskaņu nosaukumi ir Do, Re, Mi, Fa, Sol, La, Si. Augšup secība atkārtojas pēc katras Si skaņas; lejup lasi šo pašu secību pretēji.", "Izrunā vai nodziedi skaņu nosaukumus lēnām pēc kārtas. Vari skaitīt gan augšup, gan lejup; pēc Si atkal seko Do."],
    [nextNote("p1","ascend",0,1),nextNote("p2","descend",4,-1),nextNote("p3","wrap",6,1),p("p4","group-up","Kura trīs skaņu secība iet augšup pa blakus pakāpēm?","Do–Re–Mi",["Mi–Re–Do","Do–Mi–Sol","Re–Do–Mi"],"Augšup: Do, Re, Mi, Fa, Sol, La, Si."),p("p5","group-down","Kura trīs skaņu secība iet lejup pa blakus pakāpēm?","Sol–Fa–Mi",["Mi–Fa–Sol","Sol–Mi–Do","Fa–Sol–Mi"],"Lejup skaņu nosaukumu secība ir pretēja.")],
    [nextNote("c1","ascend",2,1),nextNote("c2","descend",5,-1),nextNote("c3","wrap",0,-1),p("c4","group-up","Kura secība iet augšup pa blakus pakāpēm?","Fa–Sol–La",["La–Sol–Fa","Fa–La–Do","Sol–Fa–La"],"Pēc Fa augšup seko Sol, tad La."),p("c5","group-down","Kura secība iet lejup pa blakus pakāpēm?","La–Sol–Fa",["Fa–Sol–La","La–Fa–Re","Sol–La–Fa"],"No La lejup seko Sol, tad Fa.")],
    [nextNote("r1","ascend",4,1),nextNote("r2","descend",2,-1),p("r3","wrap","Pēc Si nākamajā oktāvā ir...","Do",["Re","Mi","Fa"],"Skaņu secība cikliski atkārtojas: Si–Do."),p("r4","group-up","Pabeidz secību: Re–Mi–___","Fa",["Do","Sol","La"],"No Re augšup ir Mi, tad Fa."),p("r5","group-down","Pabeidz secību: Mi–Re–___","Do",["Fa","Sol","La"],"No Mi lejup ir Re, tad Do.")]),
  "theory:letter-names": variants(
    ["Skaņas var nosaukt arī ar burtiem: Do = C, Re = D, Mi = E, Fa = F, Sol = G, La = A, Si = H. Latvijas mūzikas skolu pierakstā B apzīmē Si bemolu, nevis pamatskaņu Si.","Iemācies savienot skaņu nosaukumus ar burtiem abos virzienos."],
    [letter("p1","letters-low","Do","C",["D","E","F"]),letter("p2","letters-middle","Fa","F",["E","G","A"]),p("p3","letters-high","Kura skaņa atbilst burtam G?","Sol",["La","Si","Fa"],"G ir Sol."),letter("p4","h","Si","H",["A","G","B"]),p("p5","reverse","Kura skaņa atbilst burtam D?","Re",["Do","Mi","Fa"],"D ir Re.")],
    [letter("c1","letters-low","Re","D",["C","E","F"]),letter("c2","letters-middle","Sol","G",["F","E","A"]),letter("c3","letters-high","La","A",["H","G","B"]),p("c4","h","Ko Latvijas skolu pierakstā apzīmē burts H?","Si",["Si♭","La","Do"],"H apzīmē pamatskaņu Si, B – Si bemolu."),p("c5","reverse","Kura skaņa atbilst burtam E?","Mi",["Do","Re","Fa"],"E ir Mi.")],
    [letter("r1","letters-low","Mi","E",["C","D","F"]),letter("r2","letters-middle","Fa","F",["G","E","A"]),p("r3","letters-high","Kura skaņa atbilst burtam A?","La",["Sol","Si","Fa"],"A ir La."),p("r4","h","Ko Latvijas mūzikas skolu pierakstā apzīmē B?","Si♭",["Si","Do","La"],"B ir Si bemols; H ir Si."),p("r5","reverse","Kura skaņa atbilst burtam C?","Do",["Re","Mi","Fa"],"C ir Do.")]),
  "theory:staff": variants(
    ["Nošu līnijkopā ir piecas līnijas un četras atstarpes. Līnijas skaita no apakšas uz augšu. Vijoles jeb Sol atslēga apzīmē Sol uz otrās līnijas.", "Piecu līniju skaņas no apakšas: Mi, Sol, Si, Re, Fa. Četras atstarpes no apakšas: Fa, La, Do, Mi."],
    [staff("p1","lines","Cik līniju ir līnijkopā?","5",["4","6","7"]),staff("p2","clef","Kuru līniju apzīmē vijoles atslēgas Sol?","Otro",["Pirmo","Trešo","Piekto"]),staff("p3","line-reading","Kura skaņa atrodas uz pirmās līnijas vijoles atslēgā?","Mi",["Fa","Do","La"]),staff("p4","space-reading","Kura skaņa atrodas pirmajā atstarpē?","Fa",["Mi","Sol","Re"]),staff("p5","reverse","Uz kuras līnijas atrodas Si?","Trešās",["Otrās","Ceturtās","Piektās"])],
    [staff("c1","lines","Cik atstarpju ir starp piecām līnijām?","4",["3","5","6"]),staff("c2","clef","Kuru skaņu norāda vijoles atslēga otrajā līnijā?","Sol",["Do","Fa","Mi"]),staff("c3","line-reading","Kura skaņa ir uz ceturtās līnijas?","Re",["Mi","Si","Fa"]),staff("c4","space-reading","Kura skaņa ir otrajā atstarpē?","La",["Fa","Do","Mi"]),staff("c5","reverse","Uz kuras no piecām līnijām atrodas Fa vijoles atslēgā?","Piektās",["Trešās","Ceturtās","Otrās"])],
    [staff("r1","lines","Kā skaita līnijkopas līnijas?","No apakšas uz augšu",["No augšas uz leju","No kreisās uz labo"]),staff("r2","clef","Kā citādi sauc vijoles atslēgu?","Sol atslēga",["Fa atslēga","Do atslēga"]),staff("r3","line-reading","Kura skaņa atrodas uz trešās līnijas?","Si",["Sol","Re","Mi"]),staff("r4","space-reading","Kura skaņa atrodas trešajā atstarpē?","Do",["La","Mi","Fa"]),staff("r5","reverse","Uz kuras no piecām līnijām atrodas Mi vijoles atslēgā?","Pirmās",["Otrās","Trešās","Piektās"])]),
  "history:elements": variants(
    ["Mūzikā temps ir kustības ātrums, dinamika ir skaļums, melodija ir muzikāli organizēta skaņu virkne, kurā nozīmīgs augstums un ritms, ritms organizē skaņu ilgumus, bet tembrs ir skaņas krāsa.", "Mēģini klausoties raksturot, vai skanējums ir kluss vai skaļš, ātrs vai lēns, un kādas skaņas atšķiras. Šajā ievadā pārbaudām jēdzienu izpratni."],
    [p("p1","tempo","Ko raksturo temps?","Mūzikas kustības ātrumu",["Skaņas augstumu","Instrumentu skaitu"],"Temps attiecas uz pulsa ātrumu."),p("p2","dynamics","Ko nozīmē dinamika?","Skaļumu un tā pārmaiņas",["Nošu nosaukumus","Instrumentu saimes"],"Dinamika raksturo skaļumu un tā pārmaiņas."),p("p3","melody","Kas ir melodija?","Muzikāli organizēta skaņu virkne",["Tikai skaļums","Tikai pauze"],"Melodija ir muzikāli organizētas skaņas."),p("p4","rhythm","Kas saistīts ar skaņu ilgumu?","Ritms",["Tembrs","Skaņas augstums"],"Ritms organizē skaņu un paužu ilgumus."),p("p5","timbre","Kā sauc skaņas krāsu?","Tembrs",["Temps","Taktsmērs"],"Tembrs ļauj atšķirt dažādu avotu skaņas.")],
    [p("c1","tempo","Orķestris spēlē arvien ātrāk. Kas mainās?","Temps",["Tembrs","Nošu augstums"],"Paātrinot kustību, mainās temps."),p("c2","dynamics","Dziesma kļūst klusāka. Kas mainās?","Dinamika",["Taktsmērs","Tempa mērvienība"],"Klusāk nozīmē mazāku skaļumu."),p("c3","melody","Ko cilvēks parasti dungo, atceroties dziesmu?","Melodiju",["Notu līnijkopas skaitu","Instrumentu grupu"],"Dungošana atkārto melodijas skaņu virkni."),p("c4","rhythm","Tāda pati skaņa skan dažādos garumos. Kas atšķiras?","Ritms",["Skaņas krāsa","Skaņas augstums"],"Ilgumu atšķirība veido ritmu."),p("c5","timbre","Flauta un tuba spēlē vienāda augstuma skaņu. Kas palīdz tās atšķirt?","Tembrs",["Vienāds augstums","Vienāds ilgums"],"Instrumentu tembri atšķiras arī pie vienāda augstuma.")],
    [p("r1","tempo","Ja vienmērīga pulsa sitieni kļūst retāki, kurš mūzikas elements mainās?","Temps",["Dinamika","Tembrs"],"Retāki pulsa sitieni nozīmē lēnāku tempu."),p("r2","dynamics","Ja mūziķis spēlē skaļāk, kas pieaug?","Skaļums",["Skaņas ilgums","Takšu skaits"],"Skaļuma maiņa pieder dinamikai."),p("r3","melody","Skaņas veido dziedamu muzikālu līniju. Kā to sauc?","Melodija",["Pauze","Tembrs"],"Melodija ir skaņu līnija."),p("r4","rhythm","Divi īsi sitieni un viens garš. Ko tie veido?","Ritmu",["Tonalitāti","Tembru"],"Dažādi skaņu ilgumi veido ritmu."),p("r5","timbre","Kāpēc atpazīstam cilvēku balsis arī pie vienāda toņa?","Atšķirīgs tembrs",["Viens taktsmērs","Vienāds temps"],"Katras balss skaņas krāsa atšķiras.")]),
  "history:instruments": variants(
    ["Orķestrī instrumentus grupē pēc skaņas veidošanās un muzicēšanas veida. Stīgu lociņinstrumenti: vijole, alts, čells, kontrabass. Stīgu strinkšķināminstrumenti: ģitāra, kokle, arfa. Koka pūšamie: flauta, oboja, klarnete, fagots. Metāla pūšamie: trompete, mežrags, trombons, tuba. Sitaminstrumenti: bungas, timpāni, ksilofons.", "Cilvēku balsu pamatgrupas (korī): soprāns, alts, tenors un bass. Soprāns ir augstākā, bass – zemākā balss grupa."],
    [p("p1","strings","Kāds instruments ir vijole?","Stīgu lociņinstruments",["Stīgu strinkšķināminstruments","Metāla pūšaminstruments","Sitaminstruments"],"Vijole ir stīgu lociņinstruments; tās stīgas parasti ieskandina ar lociņu."),p("p2","woodwinds","Kurai saimei pieder klarnete?","Koka pūšamie",["Stīgu instrumenti","Metāla pūšamie"],"Klarnete ir koka pūšaminstruments ar mēlīti."),p("p3","brass","Kurai saimei pieder tuba?","Metāla pūšamie",["Koka pūšamie","Stīgu instrumenti"],"Tuba pieder metāla pūšamajiem."),p("p4","percussion","Kurš no dotajiem pieder sitaminstrumentiem?","Timpāni",["Fagots","Čells"],"Timpānu skaņa rodas, sitot pa membrānu."),p("p5","voices","Kura no šīm ir augstākā jauktā kora balss grupa?","Soprāns",["Bass","Tenors"],"Soprāns ir augstākā no četrām pamatgrupām.")],
    [p("c1","strings","Kāds instruments ir čells?","Stīgu lociņinstruments",["Stīgu strinkšķināminstruments","Koka pūšaminstruments","Sitaminstruments"],"Čells ir stīgu lociņinstruments."),p("c2","woodwinds","Kurai saimei pieder flauta?","Koka pūšamie",["Metāla pūšamie","Sitaminstrumenti"],"Flauta skaitās koka pūšaminstruments arī tad, ja izgatavota no metāla."),p("c3","brass","Kurai saimei pieder trombons?","Metāla pūšamie",["Stīgu instrumenti","Koka pūšamie"],"Trombons ir metāla pūšaminstruments."),p("c4","percussion","Kurai grupai pieder ksilofons?","Sitaminstrumenti",["Koka pūšamie","Stīgu instrumenti"],"Ksilofona plāksnītes ieskandina ar vālītēm."),p("c5","voices","Kura jauktā kora balss grupa ir zemākā?","Bass",["Soprāns","Alts"],"Bass ir zemākā no četrām pamatgrupām.")],
    [p("r1","strings","Kāds instruments ir kontrabass?","Stīgu lociņinstruments",["Stīgu strinkšķināminstruments","Sitaminstruments","Metāla pūšaminstruments"],"Kontrabass ir stīgu lociņinstruments, ko bieži spēlē arī pizzicato."),p("r2","woodwinds","Kurai saimei pieder fagots?","Koka pūšamie",["Metāla pūšamie","Stīgu instrumenti"],"Fagots ir koka pūšaminstruments ar dubultmēlīti."),p("r3","brass","Kurai saimei pieder trompete?","Metāla pūšamie",["Sitaminstrumenti","Koka pūšamie"],"Trompete skan ar spēlētāja lūpu vibrāciju."),p("r4","percussion","Kurš no dotajiem pieder sitaminstrumentiem?","Bungas",["Oboja","Mežrags"],"Bungu skaņa rodas sitiena ietekmē."),p("r5","voices","Kura nav cilvēka balss pamatgrupa korī?","Trompete",["Alts","Tenors"],"Trompete ir instruments; alts un tenors ir balsu grupas.")])
};


const pluckedIntro = [
  ["p6","ģitāra"], ["c6","kokle"], ["r6","arfa"]
] as const;
for(const [id,name] of pluckedIntro){
  const phase=id[0]==="p"?"practice":id[0]==="c"?"check":"retry";
  lessons["history:instruments"][phase].push(p(id,"plucked","Kāds instruments ir "+name+"?","Stīgu strinkšķināminstruments",["Stīgu lociņinstruments","Koka pūšaminstruments","Sitaminstruments"],"Šie instrumenti skan, kad stīgas strinkšķina."));
}

// Real listening examples for the expression-elements lesson; isolated original tones, not repertoire recordings.
function expressionQuestions(prefix:string, variant:number):Question[] {
  const loudFirst = variant===1;
  const levels = loudFirst ? [.15,.055] : [.05+variant*.008,.14];
  const pitchMidi=[65,67,60][variant];
  const dynamicAudio:Tone[]=[{midi:pitchMidi,at:0,duration:.65,gain:levels[0]},{midi:pitchMidi,at:1,duration:.65,gain:levels[1]}];
  const fasterFirst = variant===1;
  const spacingA=fasterFirst?.28:.65-variant*.04, spacingB=fasterFirst?.62:.35;
  const tempoAudio:Tone[]=[...tones([72,72,72],spacingA),...tones([72,72,72],spacingB).map(t=>({...t,at:t.at+2.2}))];
  const same = variant===1;
  const timbreAudio:Tone[]=[{midi:pitchMidi,at:0,duration:.65,wave:variant===2?"triangle":"sine",gain:.10},{midi:pitchMidi,at:1,duration:.65,wave:same?"sine":variant===2?"sine":"triangle",gain:.10}];
  return [
    q(prefix+"6","audio-dynamics","Kura skaņa ir skaļāka?",loudFirst?"Pirmā":"Otrā",[loudFirst?"Otrā":"Pirmā"],"Dinamika raksturo skaļumu un tā pārmaiņas.",dynamicAudio),
    q(prefix+"7","audio-tempo","Kurā sitienu grupā temps ir ātrāks?",fasterFirst?"Pirmajā":"Otrajā",[fasterFirst?"Otrajā":"Pirmajā"],"Ātrākā tempā attālums starp sitieniem ir īsāks.",tempoAudio),
    q(prefix+"8","audio-timbre","Vai abām skaņām ir vienāda skaņas krāsa?",same?"Jā":"Nē",[same?"Nē":"Jā"],same?"Abas ir viena tembra skaņas.":"Skaņas var būt vienāda augstuma, bet dažādas krāsas jeb tembra.",timbreAudio)
  ];
}
lessons["history:elements"].practice.push(...expressionQuestions("p",0));
lessons["history:elements"].check.push(...expressionQuestions("c",1));
lessons["history:elements"].retry.push(...expressionQuestions("r",2));

export const bootLesson = (subjectId:string, moduleId:string) => {
  const subject = subjects.find(s => s.id === subjectId);
  const targetModule = subject?.modules.find(m => m.id === moduleId);
  return targetModule ? lessons[moduleKey(subjectId,moduleId)] : undefined;
};
