import solfege from "./learning-path-reading-solfege.json";
import theory from "./learning-path-reading-theory.json";
import history from "./learning-path-reading-history.json";
import advanced from "./learning-path-reading-advanced.json";
import supplemental from "./learning-path-reading-extra.json";

import labels from "./learning-path-reading-labels.json";
import localizedBase from "./learning-path-reading-localized.json";
import localizedAdvanced from "./learning-path-reading-localized-advanced.json";
import localizedHistory from "./learning-path-reading-localized-history.json";
import localizedRecapData from "./learning-path-recap-localized.json";
import localizedRecapAdvanced from "./learning-path-recap-localized-advanced.json";
import localizedRecapHistory from "./learning-path-recap-localized-history.json";
import type { Language } from "./i18n";

const localized: Record<string, Partial<Record<Exclude<Language,"lv">,string[]>>> = {
  ...localizedBase, ...localizedAdvanced, ...localizedHistory,
};
const readingLabels: Record<string, {en:string;ru:string}> = labels;
const noteLetters: Record<string, string> = {do:"C",re:"D",mi:"E",fa:"F",sol:"G",la:"A",si:"B"};
const noteRussian: Record<string, string> = {do:"до",re:"ре",mi:"ми",fa:"фа",sol:"соль",la:"ля",si:"си"};

/** All translated textual labels are authored in the static map; only pitch and number notation is transformed. */
export function readingText(text:string,language:Language="lv"):string {
  if(language==="lv")return text;
  if(readingLabels[text])return readingLabels[text][language];
  const noteMap=language==="en"?noteLetters:noteRussian;
  const noteText=text.replace(/(?<!\p{L})(do|re|mi|fa|sol|la|si)(?!\p{L})/giu,(match:string)=>{
    const value=noteMap[match.toLowerCase()] ?? match;
    return match===match.toLowerCase()?value.toLowerCase():value[0].toUpperCase()+value.slice(1);
  });
  return language==="en" ? noteText.replace(/(?<=\d),(?=\d)/g,".") : noteText;
}
export function readingGuideLanguage(key:string,language:Language="lv"):Language {
  if(language==="lv")return "lv";
  const values=localized[key]?.[language];
  const extra=(supplemental as Record<string,string[]>)[key]??[];
  return values?.length===9+extra.length && values.every(value=>typeof value==="string"&&value.trim().length>0)?language:"lv";
}


export const readingGuides: Record<string, string[]> = {
  ...Object.fromEntries(Object.entries(solfege).map(([id, value]) => ["solfedzo:" + id, value])),
  ...Object.fromEntries(Object.entries(theory).map(([id, value]) => ["theory:" + id, value])),
  ...Object.fromEntries(Object.entries(history).map(([id, value]) => ["history:" + id, value])),
  ...advanced,
};

export type ReadingGuide = {
  goal: string;
  sections: { title: string; text: string }[];
  example: string;
  pitfall: string;
  selfCheck: { question: string; answer: string };
};

export function getReadingGuide(key: string,language: Language = "lv"): ReadingGuide | null {
  const actualLanguage=readingGuideLanguage(key,language);
  const translations=actualLanguage==="lv"?undefined:localized[key]?.[actualLanguage];
  const values = translations?.slice(0,9) ?? readingGuides[key];
  if (!values || values.length !== 9) return null;
  const [goal, title1, text1, title2, text2, example, pitfall, question, answer] = values;
  const extra = translations?.slice(9) ?? (supplemental as Record<string,string[]>)[key];
  const sections=[{title:title1,text:text1},{title:title2,text:text2}];
  if(extra)for(let i=0;i+1<extra.length;i+=2)sections.push({title:extra[i],text:extra[i+1]});
  return { goal, sections, example, pitfall, selfCheck: { question, answer } };
}
export type ReadingTable = { caption:string; headers:[string,string]; rows:[string,string][] };
const table=(caption:string, headers:[string,string], rows:[string,string][]):ReadingTable=>({caption,headers,rows});

const intervals=table("Vienkāršie intervāli un pustoņu skaits",["Intervāls","Pustoņi"],[["Tīrā prīma (t1)","0"],["Mazā / lielā sekunda (m2 / l2)","1 / 2"],["Mazā / lielā terca (m3 / l3)","3 / 4"],["Tīrā kvarta (t4)","5"],["Tritons (pl4 / pm5)","6"],["Tīrā kvinta (t5)","7"],["Mazā / lielā seksta (m6 / l6)","8 / 9"],["Mazā / lielā septīma (m7 / l7)","10 / 11"],["Tīrā oktāva (t8)","12"]]);
const notes=table("Pamatskaņu secība un burtu nosaukumi",["Skaņa","Latvijas skolu pieraksts"],[["Do","C"],["Re","D"],["Mi","E"],["Fa","F"],["Sol","G"],["La","A"],["Si","H"],["Si bemols","B"]]);
const duration=table("Ilgumi, ja ceturtdaļnots ir viena vienība",["Nots vai atbilstoša pauze","Vienības"],[["Vesela nots","4"],["Pusnots","2"],["Ceturtdaļnots","1"],["Astotdaļnots","0,5"],["Sešpadsmitdaļnots","0,25"],["Punktēta pusnots","3"],["Punktēta ceturtdaļnots","1,5"],["Punktēta astotdaļnots","0,75"]]);
const majorMinor=table("Do mažors un la minora veidi",["Skaņkārta","Skaņu secība"],[["Do mažors","Do Re Mi Fa Sol La Si Do"],["La dabiskais minors","La Si Do Re Mi Fa Sol La"],["La harmoniskais minors","La Si Do Re Mi Fa Sol♯ La"],["La melodiskais minors (augšup)","La Si Do Re Mi Fa♯ Sol♯ La"],["La melodiskais minors (lejup)","La Sol Fa Mi Re Do Si La"]]);
const triads=table("Trijskaņu sastāvs pustoņos",["Veids","No pamatskaņas"],[["Mažora (M53)","0–4–7"],["Minora (m53)","0–3–7"],["Pamazinātais (pm53)","0–3–6"],["Palielinātais (pl53)","0–4–8"]]);
const inv=table("Do mažora trijskaņa apvērsumi",["Akords","Skaņas (no basa)"],[["T53","Do–Mi–Sol"],["T63","Mi–Sol–Do"],["T64","Sol–Do–Mi"]]);
const sevenths=table("Septakordu kvalitātes",["Trijskanis ar septīmu","No pamatskaņas pustoņos"],[["Lielais mažora septakords","0–4–7–11"],["Mazais mažora septakords","0–4–7–10"],["Lielais minora septakords","0–3–7–11"],["Mazais minora septakords","0–3–7–10"],["Mazais pamazinātais septakords","0–3–6–10"],["Pilnīgi pamazinātais septakords","0–3–6–9"],["Lielais palielinātais septakords","0–4–8–11"],["Mazais palielinātais septakords","0–4–8–10"]]);
const dominant=table("D7 apvērsumi Do mažorā",["Apvērsums","Skaņas ciešā izkārtojumā"],[["D7","Sol–Si–Re–Fa"],["D65","Si–Re–Fa–Sol"],["D43","Re–Fa–Sol–Si"],["D2","Fa–Sol–Si–Re"]]);
const compound=table("Saliktie intervāli",["Intervāls","Pustoņi"],[["Mazā nona","13"],["Lielā nona","14"],["Mazā decīma","15"],["Lielā decīma","16"]]);
const keys=table("Mažora tonalitātes un zīmju skaits",["Diēzu tonalitātes","Bemolu tonalitātes"],[["Do: 0","Do: 0"],["Sol: 1","Fa: 1"],["Re: 2","Si♭: 2"],["La: 3","Mi♭: 3"],["Mi: 4","La♭: 4"],["Si: 5","Re♭: 5"],["Fa♯: 6","Sol♭: 6"],["Do♯: 7","Do♭: 7"]]);
const meter=table("Taktsmēri un ilgumu grupas",["Taktsmērs","Pilnas takts ilgums"],[["2/4","2 ceturtdaļnotis"],["3/4","3 ceturtdaļnotis"],["4/4","4 ceturtdaļnotis"],["3/8","3 astotdaļnotis"],["6/8","6 astotdaļnotis (parasti 3+3)"],["5/8","5 astotdaļnotis (piem., 2+3)"],["7/8","7 astotdaļnotis (piem., 2+2+3)"],["5/4","5 ceturtdaļnotis (piem., 2+3)"],["8/8","8 astotdaļnotis (piem., 3+3+2)"]]);
const functions=table("Galvenie trijskaņi Do mažorā un la harmoniskajā minorā",["Do mažors","La harmoniskais minors"],[["T = Do–Mi–Sol","t = La–Do–Mi"],["S = Fa–La–Do","s = Re–Fa–La"],["D = Sol–Si–Re","D = Mi–Sol♯–Si"]]);
const families=table("Instrumentu saimes",["Saime","Piemēri"],[["Stīgu lociņinstrumenti","Vijole, alts, čells, kontrabass"],["Stīgu strinkšķināminstrumenti","Ģitāra, kokle, arfa"],["Koka pūšamie","Flauta, oboja, klarnete, fagots"],["Metāla pūšamie","Trompete, mežrags, trombons, tuba"],["Sitaminstrumenti","Timpāni, bungas, ksilofons"]]);
const periods=table("Eiropas mūzikas vēstures orientieri (aptuvenas robežas)",["Laikmets","Aptuvens laiks"],[["Antīkā Grieķija un Roma","Aptuveni 8. gs. p.m.ē.–5. gs. m.ē. (nosacīti)"],["Viduslaiki","5.–15. gs."],["Renesanse","15.–16. gs."],["Baroks","1600–1750"],["Klasicisms","Aptuveni 1750–1820"],["Romantisms","19. gs."],["Modernisma un citas tendences","19. gs. beigas – 20.–21. gs."]]);
export const readingTables:Record<string,ReadingTable> = {
  "theory:letter-names":notes,
  "theory:staff":table("Vijoles atslēgas pozīcijas no apakšas",["Uz līnijām","Atstarpēs"],[["Mi (1.)","Fa (1.)"],["Sol (2.)","La (2.)"],["Si (3.)","Do (3.)"],["Re (4.)","Mi (4.)"],["Fa (5.)","—"]]),
  "theory:duration":duration,"solfedzo:rhythm-notes":duration,"solfedzo:high-rhythm":duration,
  "theory:meter":table("Vienkāršie taktsmēri",["Taktsmērs","Vienības pilnā taktī"],[["2/4","Divas ceturtdaļnotis"],["3/4","Trīs ceturtdaļnotis"],["4/4","Četras ceturtdaļnotis"]]),"solfedzo:compound-meter":table("Taktsmēru ilgums un grupējums (3/4 un 6/8 ir vienāda ilguma)",["Taktsmērs","Grupējums"],[["3/8","3 astotdaļnotis"],["6/8","3+3 astotdaļnotis"],["3/4","2+2+2 astotdaļnotis"]]),"theory:rhythm-complex":meter,
  "theory:major":table("Mažora gamma un tonikas trijskanis",["Tonalitāte","Gamma; noturīgās skaņas"],[["Do","Do Re Mi Fa Sol La Si Do; Do Mi Sol"],["Sol","Sol La Si Do Re Mi Fa♯ Sol; Sol Si Re"],["Fa","Fa Sol La Si♭ Do Re Mi Fa; Fa La Do"],["Re","Re Mi Fa♯ Sol La Si Do♯ Re; Re Fa♯ La"]]),"theory:minor":majorMinor,"theory:interval":intervals,"solfedzo:interval-begin":table("Pirmie intervāli",["Intervāls","Pustoņi"],[["Lielā sekunda","2"],["Mazā terca","3"],["Lielā terca","4"],["Tīrā kvarta","5"],["Tīrā kvinta","7"],["Tīrā oktāva","12"]]),"solfedzo:interval-all":intervals,
  "theory:triad":triads,"solfedzo:triad":triads,"solfedzo:triads-inversions":inv,
  "theory:seventh":dominant,"solfedzo:seventh":dominant,"harmony:sevenths":dominant,
  "theory:extended-harmony":sevenths,"solfedzo:high-sevenths":sevenths,
  "theory:compound-intervals":compound,"solfedzo:high-compound":compound,
  "theory:key-signatures":table("Biežākās atslēgas zīmes",["Mažors / paralēlais minors","Zīmes"],[["Do / la","Nav"],["Sol / mi","Fa♯"],["Re / si","Fa♯ Do♯"],["La / fa♯","Fa♯ Do♯ Sol♯"],["Fa / re","Si♭"],["Si♭ / sol","Si♭ Mi♭"],["Mi♭ / do","Si♭ Mi♭ La♭"],["Mi / do♯","Fa♯ Do♯ Sol♯ Re♯"],["La♭ / fa","Si♭ Mi♭ La♭ Re♭"]]),"theory:advanced-keys":keys,"theory:functions":functions,"harmony:triad-connections":functions,"solfedzo:high-functions":functions,
  "history:early":periods,"history:high-old":periods,"history:listening":periods,
  "history:instruments":families,"instrumentation:families-score":families,
  "theory:modes":table("Skaņkārtas uz baltajiem klavieru taustiņiem",["Centrs un skaņkārta","Salīdzinājumā ar mažoru/minoru"],[["Do: joniskā","Dabiskais mažors"],["Re: doriskā","Minors ar ↑VI"],["Mi: frīģiskā","Minors ar ↓II"],["Fa: līdiskā","Mažors ar ↑IV"],["Sol: miksolīdiskā","Mažors ar ↓VII"],["La: eoliskā","Dabiskais minors"],["Si: lokriskā","Minors ar ↓II un ↓V"]]),
  "harmony:cadence":table("Kadences",["Veids","Harmoniskā pazīme"],[["Autentiskā","D–T (vai D–t)"],["Plagālā","S–T (vai s–t)"],["Puskadence","Noslēdzas uz D"],["Pilnīga autentiskā","D un T pamatveidā, soprāns tonikā noslēgumā"]]),
  "form:small":table("Formu uzbūves shēmas",["Forma","Piemērs"],[["Vienkārša divdaļu","A–B"],["Vienkārša trijdaļu","A–B–A′"],["Salikta trijdaļu","A(a–b–a) | B(c–d) | A(a–b–a)"]]),
  "form:rondo-variations":table("Materiāla atkārtojuma veidi",["Forma vai paņēmiens","Shēma"],[["Rondo","A–B–A–C–A"],["Variācijas","A–A1–A2–A3"],["Ostinato","Atkārtots modelis zem mainīgas mūzikas"]]),
  "form:sonata":table("Sonātes formas posmi",["Posms","Būtība"],[["Ekspozīcija","Tēmu izklāsts un tonāls kontrasts"],["Izstrādājums","Tēmu apstrāde, tonalitāšu maiņas"],["Reprīze","Materiāla atgriešanās, bieži blakuspartija tonikā"],["Koda (nav obligāta)","Papildu noslēgums"]]),
  "instrumentation:transposition":table("Rakstītais Do4 un koncertskaņa",["Instruments","Skan"],[["B♭ trompete / soprāna klarnete","Si♭3"],["A klarnete","La3"],["F mežrags / angļu rags","Fa3"],["E♭ alta saksofons","Mi♭3"],["Pikolo","Do5"],["Kontrabass","Do3"]]),
};

export type ReadingReference = { label:string; href:string };
const lnkc={label:"LNKC – mūzikas priekšmetu vadlīnijas",href:"https://www.lnkc.gov.lv/lv/muzikas-macibu-prieksmetu-programmas-un-vadlinijas"};
const intervalRef={label:"University of Puget Sound – intervālu teorija (angļu valodā)",href:"https://musictheory.pugetsound.edu/mt21c/IntervalsIntroduction.html"};
const meterRef={label:"University of Puget Sound – taktsmērs (angļu valodā)",href:"https://musictheory.pugetsound.edu/mt21c/meter.html"};
const harmonyRef={label:"Nacionālā enciklopēdija – akords",href:"https://enciklopedija.lv/skirklis/126898-akords"};
const historyRef={label:"Nacionālā enciklopēdija – instrumentālā mūzika",href:"https://enciklopedija.lv/skirklis/5819-instrument%C4%81l%C4%81-m%C5%ABzika"};
const musicRef={label:"Nacionālā enciklopēdija – mūzika",href:"https://enciklopedija.lv/skirklis/2827"};
function baseReadingReferences(key:string):ReadingReference[] {
  if(key==="history:folk"||key==="history:latvia"||key==="history:high-latvia")return [lnkc,{label:"LNKC – Dziesmu un deju svētku tradīcija",href:"https://www.lnkc.gov.lv/lv/jaunums/latvijas-skolas-soma-kulturas-norisu-izlase-dziesmu-un-deju-svetki"},...(key==="history:latvia"?[{label:"Nacionālā enciklopēdija – Saule, Pērkons, Daugava",href:"https://enciklopedija.lv/skirklis/257998"}]:key==="history:high-latvia"?[{label:"Nacionālā enciklopēdija – Emilis Melngailis",href:"https://enciklopedija.lv/skirklis/32584"}]:[])];
  if(key==="history:romantic"||key==="history:high-romantic")return [historyRef,{label:"Nacionālā enciklopēdija – Francis Šūberts",href:"https://enciklopedija.lv/skirklis/156859"}];
  if(key==="history:baroque"||key==="history:high-old")return [historyRef,{label:"Nacionālā enciklopēdija – Johans Sebastiāns Bahs",href:"https://enciklopedija.lv/skirklis/55126-Johans-Sebasti%C4%81ns-Bahs"}];
  if(key.startsWith("history:")||key.startsWith("form:")||key.startsWith("instrumentation:"))return [lnkc,musicRef,historyRef];
  if(key==="harmony:chromatic")return [harmonyRef,{label:"University of Puget Sound – palielinātās sekstas akordu veidi (angļu valodā)",href:"https://musictheory.pugetsound.edu/mt21c/TypesOfAugmentedSixthChords.html"},{label:"University of Puget Sound – neapoliešu sekstakorda balssvedība (angļu valodā)",href:"https://musictheory.pugetsound.edu/mt21c/VoiceLeadingNeapolitanChord.html"}];
  if(key==="theory:interval-resolutions")return [lnkc,intervalRef,{label:"LNKC – mūzikas teorijas materiāls",href:"https://www.lnkc.gov.lv/lv/media/20897/download?attachment="}];
  if(key.includes("rhythm")||key.includes("meter")||key.includes("duration")||key.includes("pulse"))return [lnkc,meterRef];
  if(key.includes("interval")||key.includes("compound"))return [lnkc,intervalRef];
  if(key.includes("triad")||key.includes("seventh")||key.startsWith("harmony:")||key.includes("function"))return [lnkc,harmonyRef];
  return [lnkc];
}

export const readingRhythms:Record<string,{ rhythm:string[]; meter:string; caption:string }> = {
  "theory:duration":{meter:"4/4",rhythm:["pusnots","ceturtdaļnots","ceturtdaļpauze"],caption:"2 + 1 + 1 = 4 ceturtdaļnošu vienības. Pauze aizņem vienu veselu pulsa sitienu."},
  "theory:meter":{meter:"3/4",rhythm:["pusnots","astotdaļnots","astotdaļnots"],caption:"Pusnots un divas astotdaļnotis aizpilda 3/4 takti."},
  "solfedzo:rhythm-notes":{meter:"2/4",rhythm:["punktēta ceturtdaļnots","astotdaļnots"],caption:"Punktēta ceturtdaļnots + astotdaļnots = 2/4 takts."},
  "solfedzo:compound-meter":{meter:"6/8",rhythm:["punktēta ceturtdaļnots","ceturtdaļnots","astotdaļnots"],caption:"3 | (2+1) = 6 astotdaļnošu vērtības: divi galvenie pulsa sitieni pa trim."},
  "solfedzo:rhythm-advanced":{meter:"2/4",rhythm:["astotdaļnots","ceturtdaļnots","astotdaļnots"],caption:"Vidējā skaņa sākas starp sitieniem un pārskan otrajam sitienam."},
  "solfedzo:high-rhythm":{meter:"2/4",rhythm:["sešpadsmitdaļnots","sešpadsmitdaļnots","sešpadsmitdaļnots","sešpadsmitdaļnots","punktēta astotdaļnots","sešpadsmitdaļnots"],caption:"8 sešpadsmitdaļnošu vienības = 2 ceturtdaļnotis."},
};

export function getReadingTable(key:string,language:Language="lv"):ReadingTable|undefined {
  const source=readingTables[key];
  if(!source || language==="lv")return source;
  const tr=(text:string)=>readingText(text,language);
  return {
    caption:tr(source.caption),headers:[tr(source.headers[0]),tr(source.headers[1])],
    rows:source.rows.map(([left,right])=>[
      key==="theory:letter-names" && language==="en" && left!=="Si bemols"?left:tr(left),
      key==="theory:letter-names"?right:tr(right),
    ]),
  };
}
export function getReadingRhythm(key:string,language:Language="lv") {
  const source=readingRhythms[key];
  return source?{...source,caption:readingText(source.caption,language)}:undefined;
}
export function readingReferences(key:string,language:Language="lv"):ReadingReference[] {
  return baseReadingReferences(key).map(ref=>({...ref,label:readingText(ref.label,language)}));
}

export function localizedRecap(key:string,original:string[],language:Language="lv"):string[] {
  if(language==="lv")return original;
  const data={...localizedRecapData,...localizedRecapAdvanced,...localizedRecapHistory} as Record<string,Partial<Record<Exclude<Language,"lv">,string[]>>>;
  const values=data[key]?.[language];
  if(values?.length===original.length && values.every(value=>typeof value==="string"&&value.trim().length>0))return values;
  if(readingGuideLanguage(key,language)!==language)return original;
  const guide=getReadingGuide(key,language);
  return guide?[guide.goal,guide.example,guide.pitfall]:[];
}
