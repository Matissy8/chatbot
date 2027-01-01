import assert from "node:assert/strict";
import {subjects,moduleKey} from "../lib/learning-path-curriculum";
import {lessons,bootLesson,type Question} from "../lib/learning-path-lessons";
import {assess,correct,validAnswer,shuffledOptions,shuffledQuestions,targetedQuestions} from "../lib/learning-path-engine";
import {gradeLabel,lessonDraftVersion,readGuestCompleted,serializeGuestCompleted} from "../lib/learning-path-session";
import {learningPathBankVersion as version} from "../lib/learning-path-feature";
import {tapPatternsForLesson,planRhythm,scoreRhythm} from "../lib/learning-path-rhythm";
// Explicit human-reviewed answer fixtures (one distinct topic-specific skill per lesson).
const fixture:[string,string,string[]][]=[
  [
    "theory:duration",
    "rest",
    [
      "4",
      "5",
      "6"
    ]
  ],
  [
    "theory:alterations",
    "natural-sign",
    [
      "Atceļ alterācijas zīmi",
      "Fa",
      "Si"
    ]
  ],
  [
    "theory:meter",
    "four",
    [
      "2",
      "1",
      "3"
    ]
  ],
  [
    "theory:major",
    "spacing",
    [
      "Pustonis",
      "VII–I",
      "Tonis"
    ]
  ],
  [
    "theory:minor",
    "melodic-up",
    [
      "VI un VII",
      "Fa♯ un Sol♯",
      "Si un Do♯"
    ]
  ],
  [
    "theory:interval",
    "number",
    [
      "4",
      "5",
      "3"
    ]
  ],
  [
    "theory:key-signatures",
    "count",
    [
      "2",
      "3",
      "4"
    ]
  ],
  [
    "solfedzo:note-repeat",
    "melody-descend",
    [
      "Jā",
      "Nē",
      "Jā"
    ]
  ],
  [
    "solfedzo:simple-meter",
    "four",
    [
      "4",
      "4",
      "4"
    ]
  ],
  [
    "solfedzo:step-leap",
    "down-leap",
    [
      "Lēciens uz leju",
      "Lēciens uz leju",
      "Lēciens uz leju"
    ]
  ],
  [
    "solfedzo:scale",
    "fifth",
    [
      "5",
      "5",
      "5"
    ]
  ],
  [
    "solfedzo:rhythm-notes",
    "quarter-eighth",
    [
      "1,0.5,0.5",
      "0.5,1,0.5",
      "0.5,0.5,1"
    ]
  ],
  [
    "solfedzo:interval-begin",
    "fifth",
    [
      "Tīrā kvinta",
      "Tīrā kvinta",
      "Tīrā kvinta"
    ]
  ],
  [
    "solfedzo:keys-degrees",
    "sixth",
    [
      "Nenoturīga",
      "Nenoturīga",
      "Nenoturīga"
    ]
  ],
  [
    "solfedzo:compound-meter",
    "groups",
    [
      "3 + 3",
      "2",
      "3"
    ]
  ],
  [
    "solfedzo:triad",
    "inversion-minor",
    [
      "Minora",
      "Minora",
      "Minora"
    ]
  ],
  [
    "history:genres",
    "form",
    [
      "Pirmā daļa atgriežas pēc atšķirīgas vidusdaļas",
      "AB",
      "ABA"
    ]
  ],
  [
    "history:folk",
    "singing",
    [
      "Bez instrumentu pavadījuma",
      "Visi izpilda vienu melodisko balsi",
      "Vienlaikus skan vairākas atšķirīgas muzikālas balsis"
    ]
  ],
  [
    "theory:triad",
    "build",
    [
      "Sol–Do–Mi",
      "Fa–La–Re",
      "Do–Fa–La"
    ]
  ],
  [
    "theory:functions",
    "inverse",
    [
      "Si",
      "Sol",
      "La"
    ]
  ],
  [
    "theory:interval-resolutions",
    "resolution",
    [
      "Mi–Do (m6)",
      "Do–Mi (l3)",
      "Si–Sol (m6)"
    ]
  ],
  [
    "theory:seventh",
    "inverse",
    [
      "D65",
      "D43",
      "D2"
    ]
  ],
  [
    "theory:leading-seventh",
    "minor",
    [
      "Sol♯–Si–Re–Fa",
      "Do♯–Mi–Sol–Si♭",
      "Re♯–Fa♯–La–Do"
    ]
  ],
  [
    "theory:advanced-keys",
    "relative-flat",
    [
      "fa minors",
      "mi♭ minors",
      "la♭ minors"
    ]
  ],
  [
    "theory:forms-terms",
    "articulation",
    [
      "Saistīti",
      "Īsi un atdalīti",
      "Izturēt skaņas ilgumu"
    ]
  ],
  [
    "theory:final",
    "chord",
    [
      "Sol–Si–Re–Fa",
      "Re–Fa♯–La–Do",
      "Do–Mi–Sol–Si♭"
    ]
  ],
  [
    "solfedzo:interval-all",
    "octave",
    [
      "Tīrā oktāva",
      "Tīrā prīma",
      "Tīrā oktāva"
    ]
  ],
  [
    "solfedzo:triads-inversions",
    "first",
    [
      "63",
      "64",
      "53"
    ]
  ],
  [
    "solfedzo:rhythm-advanced",
    "triplet",
    [
      "⅓ + ⅓ + ⅓ + 1",
      "1 + ⅓ + ⅓ + ⅓",
      "½ + ½ + 1"
    ]
  ],
  [
    "solfedzo:interval-resolutions",
    "expand",
    [
      "Paplašinās",
      "Sašaurinās",
      "Paplašinās"
    ]
  ],
  [
    "solfedzo:seventh",
    "third",
    [
      "D2",
      "D7",
      "D65"
    ]
  ],
  [
    "solfedzo:sequences",
    "sequence-4",
    [
      "Mazā septīma → Lielā septīma",
      "Lielā septīma → Mazā septīma",
      "Mazā septīma → Lielā septīma"
    ]
  ],
  [
    "solfedzo:dictation",
    "melody-1",
    [
      "I–III–II–I",
      "I–II–IV–III",
      "I–II–III–II"
    ]
  ],
  [
    "solfedzo:final",
    "seventh",
    [
      "D65",
      "D43",
      "D2"
    ]
  ],
  [
    "history:early",
    "renaissance",
    [
      "Madrigāls",
      "Motete",
      "Džovanni Pjerluidži da Palestrīna"
    ]
  ],
  [
    "history:baroque",
    "bach",
    [
      "J. S. Bahs",
      "J. S. Baham",
      "J. S. Bahs"
    ]
  ],
  [
    "history:classical",
    "mozart",
    [
      "V. A. Mocarts",
      "V. A. Mocarts",
      "V. A. Mocarts"
    ]
  ],
  [
    "history:romantic",
    "liszt",
    [
      "F. Lists",
      "F. Lists",
      "Simfoniskā poēma – Lists"
    ]
  ],
  [
    "history:opera",
    "national",
    [
      "Musorgska Boriss Godunovs",
      "B. Smetana",
      "A. Dvoržāks"
    ]
  ],
  [
    "history:latvia",
    "foundations",
    [
      "1873",
      "Rīgā",
      "Koru dziedāšana un Dziesmu svētki"
    ]
  ],
  [
    "history:modern",
    "expression",
    [
      "A. Bergs",
      "A. Šēnbergs",
      "A. Vēberns"
    ]
  ],
  [
    "history:listening",
    "polyphony",
    [
      "Imitācija",
      "Vienbalsība",
      "Polifonija"
    ]
  ],
  [
    "theory:compound-intervals",
    "enharmonic",
    [
      "pl2",
      "m3",
      "pm5"
    ]
  ],
  [
    "theory:modes",
    "scale-degree",
    [
      "IV paaugstināta",
      "VI paaugstināta",
      "VII pazemināta"
    ]
  ],
  [
    "theory:extended-harmony",
    "seventh-shape-0",
    [
      "Lielais mažora septakords",
      "Lielais minora septakords",
      "Mazais palielinātais septakords"
    ]
  ],
  [
    "theory:rhythm-complex",
    "tuplet",
    [
      "Vienu ceturtdaļnoti",
      "Vienu pusnoti",
      "3"
    ]
  ],
  [
    "theory:advanced-summary",
    "dominant",
    [
      "D7 uz dominanti (V/V)",
      "D7 uz dominanti (V/V)",
      "D7 uz dominanti (V/V)"
    ]
  ],
  [
    "solfedzo:high-compound",
    "decima-down",
    [
      "Lielā decīma",
      "Mazā decīma",
      "Lielā decīma"
    ]
  ],
  [
    "solfedzo:high-degrees",
    "minor-unstable",
    [
      "6",
      "7",
      "2"
    ]
  ],
  [
    "solfedzo:high-sevenths",
    "diminished",
    [
      "Mazais pamazinātais septakords",
      "Pilnīgi pamazinātais septakords",
      "Mazais pamazinātais septakords"
    ]
  ],
  [
    "solfedzo:high-functions",
    "cadences",
    [
      "T–D–T",
      "S–D–T",
      "T–S–D"
    ]
  ],
  [
    "solfedzo:high-sequences",
    "one",
    [
      "Mazā sekunda → Lielā terca → Tīrā kvinta",
      "Lielā sekunda → Mazā terca → Tīrā kvarta",
      "Mazā terca → Tīrā kvinta → Tīrā oktāva"
    ]
  ],
  [
    "solfedzo:high-rhythm",
    "missing",
    [
      "8",
      "6",
      "7"
    ]
  ],
  [
    "solfedzo:high-summary",
    "compound",
    [
      "Lielā nona",
      "Mazā decīma",
      "Lielā decīma"
    ]
  ],
  [
    "harmony:satb",
    "parallel",
    [
      "Paralēlas kvintas",
      "Paralēlas oktāvas",
      "Decīmas"
    ]
  ],
  [
    "harmony:triad-connections",
    "shared",
    [
      "Do",
      "Re",
      "Fa"
    ]
  ],
  [
    "harmony:cadence",
    "resolve",
    [
      "Re",
      "Fa♯",
      "Sol"
    ]
  ],
  [
    "harmony:sevenths",
    "d7bass",
    [
      "Si",
      "Sol",
      "Sol"
    ]
  ],
  [
    "harmony:secondary-dominants",
    "dd7",
    [
      "Re–Fa♯–La–Do",
      "La–Do♯–Mi–Sol",
      "Sol–Si–Re–Fa"
    ]
  ],
  [
    "harmony:modulation",
    "pivot",
    [
      "S",
      "T",
      "T"
    ]
  ],
  [
    "harmony:chromatic",
    "neapolitan",
    [
      "Re♭–Fa–La♭",
      "Mi♭–Sol–Si♭",
      "Fa–La–Do"
    ]
  ],
  [
    "harmony:period-analysis",
    "harmonic-rhythm",
    [
      "2",
      "3",
      "1"
    ]
  ],
  [
    "form:period",
    "phrase",
    [
      "Simetrisks",
      "Asimetrisks",
      "Simetrisks"
    ]
  ],
  [
    "form:small",
    "compound",
    [
      "Saliktā trijdaļu forma",
      "Saliktā trijdaļu forma",
      "Analizējot katras daļas iekšējo uzbūvi"
    ]
  ],
  [
    "form:rondo-variations",
    "rondo",
    [
      "Rondo",
      "A",
      "B, C, D"
    ]
  ],
  [
    "form:sonata",
    "exposition",
    [
      "Ekspozīcija",
      "Dominantes tonalitātē",
      "Paralēlais mažors"
    ]
  ],
  [
    "form:analysis-summary",
    "comparison",
    [
      "Žanrs/ciklisks orķestra skaņdarbs",
      "Faktūras organizācijas veids",
      "Formas princips"
    ]
  ],
  [
    "instrumentation:families-score",
    "reeds",
    [
      "Oboja",
      "Klarnete",
      "Flauta"
    ]
  ],
  [
    "instrumentation:transposition",
    "eb",
    [
      "Mi♭3",
      "Do4",
      "Si♭3"
    ]
  ],
  [
    "instrumentation:technique",
    "strings",
    [
      "Plūkt stīgas",
      "Atgriezties pie lociņa",
      "Čellam"
    ]
  ],
  [
    "instrumentation:arrangement",
    "score",
    [
      "Jā",
      "Jā",
      "Nē"
    ]
  ],
  [
    "history:high-old",
    "opera",
    [
      "K. Monteverdi",
      "Agrīnā opera",
      "Renesanses beigās un baroka sākumā"
    ]
  ],
  [
    "history:high-classical",
    "haydn",
    [
      "Stīgu kvartetiem",
      "94. simfonija",
      "Radīšana"
    ]
  ],
  [
    "history:high-romantic",
    "program",
    [
      "H. Berliozs",
      "F. Lists",
      "Simfoniska poēma"
    ]
  ],
  [
    "history:high-modern",
    "impression",
    [
      "K. Debisī",
      "Dafnīds un Hloja",
      "Bergamaskas svīta (Suite bergamasque)"
    ]
  ],
  [
    "history:high-latvia",
    "stage",
    [
      "Baņuta",
      "Jānis Mediņš",
      "Alfrēds Kalniņš"
    ]
  ],
  [
    "solfedzo:pitch",
    "down-close",
    [
      "Zemāka",
      "Zemāka",
      "Zemāka"
    ]
  ],
  [
    "solfedzo:pulse",
    "tempo",
    [
      "Otrais",
      "Pirmais",
      "Otrais"
    ]
  ],
  [
    "theory:notes",
    "wrap",
    [
      "Do",
      "Si",
      "Do"
    ]
  ],
  [
    "theory:letter-names",
    "h",
    [
      "H",
      "Si",
      "Si♭"
    ]
  ],
  [
    "theory:staff",
    "line-reading",
    [
      "Mi",
      "Re",
      "Si"
    ]
  ],
  [
    "history:elements",
    "audio-timbre",
    [
      "Nē",
      "Jā",
      "Nē"
    ]
  ],
  [
    "history:instruments",
    "plucked",
    [
      "Stīgu strinkšķināminstruments",
      "Stīgu strinkšķināminstruments",
      "Stīgu strinkšķināminstruments"
    ]
  ]
];
const phases=["practice","check","retry"] as const;
const entries=Object.entries(lessons);
const all=entries.flatMap(([key,l])=>phases.flatMap(phase=>l[phase].map(q=>({key,phase,q}))));
let pass=0,fail=0;
function audit(name:string,fn:()=>void){try{fn();console.log(String(++pass+fail).padStart(3,"0")+" PASS "+name)}catch(e){++fail;console.error(String(pass+fail).padStart(3,"0")+" FAIL "+name+": "+(e instanceof Error?e.message:String(e)))}}
const exact=(qs:Question[])=>Object.fromEntries(qs.map(q=>[q.id,q.answer]));
const wrong=(q:Question)=>q.options.find(x=>x!==q.answer)!;
const normalize=(s:string)=>s.normalize("NFC").trim().replace(/\s+/gu," ");
const stimulus=(q:Question)=>JSON.stringify([q.prompt,q.audio,q.staffStep,q.rhythm,q.meter,[...q.options].sort()]);
for(const [key,skill,expected] of fixture){
 audit(key+" / "+skill,()=>{
  const l=lessons[key];assert(l);
  const qs=phases.map(p=>l[p].find(x=>x.skill===skill));assert(qs.every(Boolean));
  const values=qs.map(q=>key==="solfedzo:rhythm-notes"?q!.answer.split(" + ").map(x=>x.includes("astotdaļnots")?.5:x.includes("ceturtdaļnots")?1:NaN).join(","):q!.answer);
  assert.deepEqual(values,expected);
 });
}
// Seventeen cross-cutting audit categories, each applied exhaustively wherever relevant.
audit("84: curriculum ↔ playable content, no omitted or orphan themes",()=>{
 const keys=subjects.flatMap(s=>s.modules.map(m=>moduleKey(s.id,m.id)));assert.equal(new Set(keys).size,83);assert.deepEqual([...keys].sort(),Object.keys(lessons).sort());assert.deepEqual(fixture.map(x=>x[0]).sort(),keys.sort());for(const s of subjects)for(const m of s.modules)assert.equal(bootLesson(s.id,m.id),lessons[moduleKey(s.id,m.id)]);
});
audit("85: precise six subject names and course progression",()=>{
 assert.deepEqual(subjects.map(s=>s.title),["Solfedžo","Mūzikas teorija","Mūzikas literatūra","Harmonija","Mūzikas forma","Instrumentācija"]);for(const s of subjects){const gs=s.modules.filter(m=>typeof m.grade==="number").map(m=>Number(m.grade));assert(gs.every((g,i)=>!i||g>=gs[i-1]));assert.deepEqual([...new Set(gs.filter(g=>g>8))],[9,10,11,12])}
 assert.deepEqual([0,8,9,10,11,12].map(gradeLabel),["Sagatavošanas klase","8. klase","9. klase (I kurss)","10. klase (II kurss)","11. klase (III kurss)","12. klase (IV kurss)"]);
});
audit("86: coherent theory and balanced bank lengths",()=>{for(const [k,l]of entries){assert(l.theory.length&&l.theory.every(t=>normalize(t).length>=30),k);assert(l.check.length>=5&&l.check.length<20);assert.equal(l.practice.length,l.check.length,k);assert.equal(l.retry.length,l.check.length,k)}assert.equal(all.length,1284)});
audit("87: no duplicate choices after whitespace and Unicode normalization",()=>{for(const {key,q}of all){const opts=q.options.map(normalize);assert(opts.every(Boolean));assert.equal(opts.length,new Set(opts).size,key+" "+q.id);assert.equal(opts.filter(s=>s===normalize(q.answer)).length,1)}});
audit("88: question identities are stable and phase-specific",()=>{for(const [key,l]of entries){const ids=phases.flatMap(p=>l[p].map(q=>q.id));assert.equal(ids.length,new Set(ids).size,key);for(const [i,p]of phases.entries())assert(l[p].every(q=>q.id.startsWith(["p","c","r"][i])&&/^\w\d+$/.test(q.id)),key)}});
audit("89: exact same skill coverage in learning, check, remediation",()=>{for(const [k,l]of entries){const skills=l.check.map(q=>q.skill).sort();assert.equal(new Set(skills).size,l.check.length,k);for(const p of phases)assert.deepEqual(l[p].map(q=>q.skill).sort(),skills,k)}});
audit("90: feedback and question wording complete, no known misspellings",()=>{for(const {key,q}of all){assert(normalize(q.prompt).length>=8&&normalize(q.feedback).length>=8,key+" "+q.id);assert(!/[\uFFFD]/.test(q.prompt+q.feedback+q.answer),key);assert(!/pamattrijskņa|tonicizācija\)s|Klarinete|G\. Pučīni|neapolitiešu|pusnotiska pauze|(?:ceturtdaļ|astotdaļ|sešpadsmitdaļ|pus)note(?!\p{L})/iu.test([q.prompt,q.feedback,q.answer,...q.options].join(" ")),key+" "+q.id)}});
audit("91: no exact reused assessment and remediation stimulus",()=>{for(const [k,l]of entries)for(const q of l.check){assert.notEqual(stimulus(q),stimulus(l.retry.find(r=>r.skill===q.skill)!),k);assert.notEqual(stimulus(q),stimulus(l.practice.find(r=>r.skill===q.skill)!),k)}});
audit("92: every supplied correct answer accepted and every distractor rejected",()=>{for(const {key,q}of all){assert(correct(q,q.answer),key+" "+q.id);for(const choice of q.options.filter(x=>x!==q.answer))assert(!correct(q,choice),key+" "+q.id+" "+choice)}});
audit("93: every check skill graded wrong independently, one-point decrement",()=>{for(const [key,l]of entries){const answers=exact(l.check);assert.equal(assess(l.check,answers).score,l.check.length);for(const q of l.check){const got=assess(l.check,{...answers,[q.id]:wrong(q)});assert(got.complete);assert.equal(got.score,l.check.length-1,key+" "+q.skill);assert.deepEqual(got.missed.map(x=>x.skill),[q.skill])}}});
audit("94: incomplete, unknown, missing and additional answers are rejected",()=>{for(const [key,l]of entries){const answers=exact(l.check);assert(!assess(l.check,{}).complete);for(const q of l.check){const partial={...answers};delete partial[q.id];assert(!assess(l.check,partial).complete,key);assert(!assess(l.check,{...answers,[q.id]:"__invalid__"}).complete,key)}assert(!assess(l.check,{...answers,unexpected:"anything"}).complete,key)}});
audit("95: multiple simultaneous errors preserve only missed skills through retry",()=>{for(const [key,l]of entries){const bad=l.check.filter((_,i)=>i%2===0);const answers=exact(l.check);for(const q of bad)answers[q.id]=wrong(q);const result=assess(l.check,answers);assert.equal(result.missed.length,bad.length,key);for(const mode of ["practice","retry"] as const){const target=targetedQuestions(l,result.missed,mode);assert.deepEqual(target.map(q=>q.skill).sort(),bad.map(q=>q.skill).sort(),key);assert.equal(assess(target,exact(target)).score,bad.length,key)}}});
audit("96: numeric decimal syntax, equivalent comma and dot, invalid formats",()=>{for(const {q,key}of all.filter(x=>x.q.inputKind==="number")){const n=Number(q.answer.replace(",","."));assert(Number.isFinite(n),key);assert(correct(q,String(n)));assert(correct(q,String(n).replace(".",",")));if(Number.isInteger(n))assert(correct(q,n+".0"));for(const s of ["","NaN","Infinity","1e2","1.2.3","1,2.3","-","12/3","0000000"])assert(!validAnswer(q,s),key+" "+s);assert(!correct(q,String(n+1)),key)}});
audit("97: option permutations and question shuffling across varying seeds",()=>{for(const {q,key}of all){const positions=new Set<number>();for(let i=0;i<64;i++){const o=shuffledOptions(q,"seed"+i);assert.deepEqual([...o].sort(),[...q.options].sort(),key);positions.add(o.indexOf(q.answer))}assert.equal(positions.size,q.options.length,key+" "+q.id+" answer distribution")}for(const [k,l]of entries){const sets=new Set<string>();for(let i=0;i<30;i++){const q=shuffledQuestions(l.check,i);assert.deepEqual(q.map(x=>x.id).sort(),l.check.map(x=>x.id).sort(),k);sets.add(q.map(x=>x.id).join(","))}assert(sets.size>3,k)}});
audit("98: audio timing, oscillator pitch, volume, waveform and simultaneous headroom",()=>{for(const {q,key}of all.filter(x=>x.q.audio)){const tones=q.audio!;assert(tones.length>=2&&tones.length<=32,key);for(const t of tones){assert(Number.isInteger(t.midi)&&t.midi>=0&&t.midi<=127,key);assert(Number.isFinite(t.at)&&t.at>=0);assert(Number.isFinite(t.duration)&&t.duration>=.05&&t.duration<5);assert(!t.wave||["sine","triangle","square"].includes(t.wave));assert(t.gain===undefined||t.gain>=.02&&t.gain<=.18)}assert(tones.every((t,i)=>!i||t.at>=tones[i-1].at),key);for(const t of tones)assert(tones.filter(x=>x.at<=t.at&&x.at+x.duration>t.at).reduce((a,x)=>a+(x.gain??.13),0)<=1,key)}});
audit("99: valid visual rhythm symbols, pulse counts and rest-aware tap scores",()=>{const figures:Record<string,number>={"vesela nots":4,"pusnots":2,"ceturtdaļnots":1,"astotdaļnots":.5,"sešpadsmitdaļnots":.25,"punktēta pusnots":3,"punktēta ceturtdaļnots":1.5,"puspauze":2,"ceturtdaļpauze":1,"astotdaļpauze":.5,"sešpadsmitdaļpauze":.25};for(const {q,key}of all){if(q.staffStep!==undefined)assert(Number.isInteger(q.staffStep)&&q.staffStep>=0&&q.staffStep<=8,key);if(q.rhythm){const total=q.rhythm.reduce((a,f)=>a+figures[f],0);assert(Number.isFinite(total)&&total>0,key);if(q.meter)assert(total<=Number(q.meter.split("/")[0]),key)}}for(const k of Object.keys(lessons))for(const p of tapPatternsForLesson(k))for(const bpm of [60,75,90]){const plan=planRhythm(p,bpm);assert.equal(scoreRhythm(plan.expected,plan.expected,plan.tolerance).matched,plan.expected.length);assert.equal(scoreRhythm(plan.expected,[],plan.tolerance).missed,plan.expected.length);assert.equal(plan.duration,Number(p.meter.split("/")[0])*plan.beatMs);assert.equal(plan.expected.length,p.figures.filter(f=>!f.includes("pauze")).length)}});
audit("100: published bank versions, stale guest completions, current completion and separate draft versions",()=>{const known=(key:string)=>Boolean(lessons[key]);const keys=Object.keys(lessons);assert.deepEqual(readGuestCompleted(keys,known).sort(),keys.filter(k=>version(k)===1).sort());assert.deepEqual(readGuestCompleted(serializeGuestCompleted(keys),known).sort(),keys.sort());for(const k of keys){assert(!readGuestCompleted([{key:k,version:version(k)-1}],known).length,k);assert.equal(new Set(readGuestCompleted([{key:k,version:version(k)},{key:k,version:version(k)}],known)).size,1);assert(lessonDraftVersion(k))}assert.equal(version("history:instruments"),3);assert.equal(version("instrumentation:families-score"),3);assert.equal(readGuestCompleted([{key:"not-existent",version:1}],known).length,0)});
assert.equal(pass+fail,100);console.log("Audit result "+pass+"/100 checks; "+all.length+" variants across "+entries.length+" themes.");
if(fail)process.exitCode=1;