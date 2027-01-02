import type { Language } from "./i18n";
import { translate } from "./i18n";
import type { Question } from "./learning-path-lessons";
import data from "./learning-path-question-localization.json";
import theorySolfege from "./learning-path-question-localization-theory-solfege.json";
import formInstruments from "./learning-path-question-localization-form-instruments.json";

type Pair = [en:string, ru:string];
const dictionary: Record<string, Pair> = {...data,...theorySolfege,...formInstruments} as unknown as Record<string, Pair>;
const notesToRu:Record<string,string> = {Do:"До",Re:"Ре",Mi:"Ми",Fa:"Фа",Sol:"Соль",La:"Ля",Si:"Си",do:"до",re:"ре",mi:"ми",fa:"фа",sol:"соль",la:"ля",si:"си"};
const rhythmWords:Record<string,Pair> = {
 "vesela nots":["whole note","целая нота"],"pusnots":["half note","половинная нота"],"ceturtdaļnots":["quarter note","четвертная нота"],
 "astotdaļnots":["eighth note","восьмая нота"],"sešpadsmitdaļnots":["sixteenth note","шестнадцатая нота"],
 "punktēta pusnots":["dotted half note","половинная нота с точкой"],"punktēta ceturtdaļnots":["dotted quarter note","четвертная нота с точкой"],
 "punktēta astotdaļnots":["dotted eighth note","восьмая нота с точкой"],
 "veselpauze":["whole rest","целая пауза"],"puspauze":["half rest","половинная пауза"],"ceturtdaļpauze":["quarter rest","четвертная пауза"],
 "astotdaļpauze":["eighth rest","восьмая пауза"],"sešpadsmitdaļpauze":["sixteenth rest","шестнадцатая пауза"]
};
const intervals:Record<string,Pair> = {
 "tīrā prīma":["perfect unison","чистая прима"],"mazā sekunda":["minor second","малая секунда"],"lielā sekunda":["major second","большая секунда"],
 "mazā terca":["minor third","малая терция"],"lielā terca":["major third","большая терция"],"tīrā kvarta":["perfect fourth","чистая кварта"],"palielinātā kvarta":["augmented fourth","увеличенная кварта"],"pamazinātā kvinta":["diminished fifth","уменьшённая квинта"],"tīrā kvinta":["perfect fifth","чистая квинта"],
 "mazā seksta":["minor sixth","малая секста"],"lielā seksta":["major sixth","большая секста"],"mazā septīma":["minor seventh","малая септима"],"lielā septīma":["major seventh","большая септима"],"tīrā oktāva":["perfect octave","чистая октава"],"mazā nona":["minor ninth","малая нона"],"lielā nona":["major ninth","большая нона"],"mazā decīma":["minor tenth","малая децима"],"lielā decīma":["major tenth","большая децима"],"tritons":["tritone","тритон"]
};
const capitalize=(s:string)=>s[0].toUpperCase()+s.slice(1);
const roman=/^(?:[IVX]+|[0-9]+)$/;
const pitchToken=/^(?:Do|Re|Mi|Fa|Sol|La|Si|do|re|mi|fa|sol|la|si|[A-H])(?:[♭♯♮#b])?(?:\d+)?$/;
function noteRussian(x:string){return x.replace(/(?:Do|Re|Mi|Fa|Sol|La|Si|do|re|mi|fa|sol|la|si)/g,n=>notesToRu[n]??n);}
function translateNotation(s:string,language:"en"|"ru"):string|undefined{
 // Only recognised pitch/degree/form tokens may pass through untranslated.
 if(/^[\d¼½¾⅓⅔\s,./:+×÷=−–\-()]+$/.test(s)||/^[ABCDEXIV]+(?:['′]+)?$/.test(s)) return language==="en" ? s.replace(/(?<=\d),(?=\d)/g,".") : s;
 const tokens=s.split(/[\s,–—\-]+/).filter(Boolean);
 if(tokens.length&&tokens.every(x=>pitchToken.test(x)||roman.test(x))) return language==="ru"?noteRussian(s):s;
 const separated=s.split(/\s+(?:un|tad)\s+/);
 if(separated.length>1&&separated.every(x=>pitchToken.test(x)||roman.test(x))) return separated.map(x=>language==="ru"?noteRussian(x):x).join(s.includes(" un ")?language==="en"?" and ":" и ":language==="en"?" then ":" затем ");
 if(/^\p{Lu}(?:[0-9]{1,2})?(?:[♭♯])?(?:[–—\-]\p{Lu}(?:[0-9]{1,2})?(?:[♭♯])?)*$/u.test(s)&&/^[A-HKSTDIV0-9♯♭–—-]+$/.test(s)) return s;
 if(/^([TtSsD](?:53|63|64|7|65|43|2)?)(?:[–—\-](?:[TtSsD](?:53|63|64|7|65|43|2)?))+$/.test(s))return s;
 // Rhythmic diagrams contain only note/rest names and symbols.
 const pieces=s.split(" + ");
 if(pieces.every(x=>{const m=x.match(/^[♩♪𝅗𝅥𝅝𝅘𝅥𝅯𝄽𝄾𝄼.]+ \((.*)\)$/u);return m&&rhythmWords[m[1]];})) return pieces.map(x=>x.replace(/\(([^()]*)\)/,(_,word:string)=>"("+rhythmWords[word][language==="en"?0:1]+")")).join(" + ");
 return undefined;
}
function exact(s:string,language:"en"|"ru"):string|undefined{
 const idx=language==="en"?0:1;
 if(dictionary[s]?.[idx])return dictionary[s][idx];
 const i=intervals[s.toLowerCase()]; if(i)return s[0]===s[0].toUpperCase()?capitalize(i[idx]):i[idx];
 if(rhythmWords[s])return rhythmWords[s][idx]; if(rhythmWords[s.toLowerCase()])return capitalize(rhythmWords[s.toLowerCase()][idx]);
 const notation=translateNotation(s,language);if(notation!==undefined)return notation;
 const existing=translate(language,s); if(existing!==s)return existing;
 return undefined;
}
function generated(s:string,language:"en"|"ru"):string|undefined {
 const en=language==="en";
 const ruCount=(n:string, forms:[string,string,string])=>{const x=Number(n), last=x%10, last2=x%100;return last2>=11&&last2<=14?forms[2]:last===1?forms[0]:last>=2&&last<=4?forms[1]:forms[2]};
 let a=s.match(/^Ilgumi: ([\d¼½¾⅓⅔+\s]+)\.$/);if(a)return (en?"Durations: ":"Длительности: ")+a[1]+".";
 a=s.match(/^Pakāpes: ([IVX–—\-\s]+)\.$/);if(a)return (en?"Scale degrees: ":"Ступени: ")+a[1]+".";
 a=s.match(/^(.+) šeit aptver (\d+) pustoņus\.$/);if(a){const c=exact(a[1],language);if(c)return en?`${c} spans ${a[2]} ${Number(a[2])===1?"semitone":"semitones"} here.`:`${c} здесь охватывает ${a[2]} ${ruCount(a[2],["полутон","полутона","полутонов"])}.`;}
 a=s.match(/^Vispirms (.+), tad (.+)\.$/);if(a){const first=exact(a[1],language),second=exact(a[2],language);if(first&&second)return en?`First ${first.toLowerCase()}, then ${second.toLowerCase()}.`:`Сначала ${first.toLowerCase()}, затем ${second.toLowerCase()}.`;}
 const items=s.split(" → ");if(items.length>1){const translated=items.map(x=>exact(x,language));if(translated.every(x=>x!==undefined))return translated.join(" → ");}
 let m=s.match(/^Pustoņu skaits šajā piemērā: (\d+)\. Pareizais intervāla nosaukums: (.+)\.$/);
 if(m){const interval=exact(m[2],language);if(interval)return en?`Number of semitones in this example: ${m[1]}. Correct interval: ${interval}.`:`Количество полутонов в примере: ${m[1]}. Правильный интервал: ${interval}.`;}
 m=s.match(/^Pēdējā skaņa ir (\d+)\. pakāpe\. Mažorā noturīgas ir I, III un V\.$/);
 if(m)return en?`The last note is scale degree ${m[1]}. In major, degrees I, III and V are stable.`:`Последний звук — ${m[1]}-я ступень. В мажоре устойчивы I, III и V ступени.`;
 m=s.match(/^Pakāpes skaita no tonikas augšup; noskaitot (\d+)\. pakāpi, iegūst šo skaņu\.$/);
 if(m)return en?`Count upwards from the tonic: scale degree ${m[1]} gives this note.`:`Считай ступени вверх от тоники: это ${m[1]}-я ступень.`;
 m=s.match(/^Šajā piemērā bija (\d+) sitieni\. Skaiti katru pēc kārtas\.$/);
 if(m)return en?`There ${m[1]==="1"?"is":"are"} ${m[1]} ${m[1]==="1"?"beat":"beats"} in this example. Count each one in turn.`:`В этом примере ${m[1]} ${ruCount(m[1],["удар","удара","ударов"])}. Считай каждый по порядку.`;
 m=s.match(/^Kāds intervāls ir (.+) augšup\?$/); if(m){const n=translateNotation(m[1],language);if(n)return en?`What is the ascending interval ${n}?`:`Какой восходящий интервал образуют звуки ${n}?`;}
 m=s.match(/^Kāds intervāls no (.+) uz (.+)\?$/); if(m){const n=translateNotation(m[1],language),z=translateNotation(m[2],language);if(n&&z)return en?`What interval goes from ${n} to ${z}?`:`Какой интервал от ${n} до ${z}?`;}
 m=s.match(/^Cik pakāpes aptver (.+) augšup\?$/); if(m){const n=translateNotation(m[1],language);if(n)return en?`How many scale degrees does the ascending interval ${n} span?`:`Сколько ступеней охватывает восходящий интервал ${n}?`;}
 m=s.match(/^Kā burtiem apzīmē (.+)\?$/); if(m){const n=translateNotation(m[1],language);if(n)return en?`What letter represents ${n}?`:`Какой буквой обозначают ноту ${n}?`;}
 m=s.match(/^Kura pamatskaņa ir nākamā (augšup|lejup) pēc (.+)\?$/); if(m){const n=translateNotation(m[2],language);if(n)return en?`Which natural note comes next ${m[1]==="augšup"?"upwards":"downwards"} from ${n}?`:`Какой основной звук расположен непосредственно ${m[1]==="augšup"?"выше":"ниже"} ноты ${n.toLowerCase()}?`;}
 m=s.match(/^Kāds ir attēlotā ritma kopējais ilgums (astotdaļnotīs|ceturtdaļnotīs)\?(?: \((.*)\))?$/);if(m){const p=m[2]?.split(" + ").map(x=>rhythmWords[x]?.[en?0:1]);if(m[2]&&p?.some(x=>!x))return undefined;return (en?`What is the total duration of the rhythm in ${m[1]==="astotdaļnotīs"?"eighth":"quarter"} notes?`:`Какова общая длительность ритма в ${m[1]==="astotdaļnotīs"?"восьмых":"четвертных"} нотах?`)+(p?.length?` (${p.join(" + ")})`:"");}
 m=s.match(/^(\d+\/\d+) taktī attēlota ritma daļa\. Cik astotdaļnošu ilguma vēl trūkst\?(?: \((.*)\))?$/);if(m){const p=m[2]?.split(" + ").map(x=>rhythmWords[x]?.[en?0:1]);if(m[2]&&p?.some(x=>!x))return undefined;return (en?`The rhythm shown fills part of a ${m[1]} bar. How many eighth-note values are still missing?`:`Показанный ритм занимает часть такта ${m[1]}. Сколько восьмых длительностей ещё не хватает?`)+(p?.length?` (${p.join(" + ")})`:"");}
 m=s.match(/^Taktī kopā vajag (\d+) astotdaļnošu ilgumu; atņem doto notu un paužu kopējo ilgumu\.$/);if(m)return en?`The complete bar lasts ${m[1]} eighth notes; subtract the combined duration of the given notes and rests.`:`Полный такт длится ${m[1]} восьмых; вычти общую длительность указанных нот и пауз.`;
 m=s.match(/^(Do|Re|Mi|Fa|Sol|La|Si)(♭|♯)? mažora paralēlais minors$/);if(m)return en?`Relative minor of ${m[1]}${m[2]??""} major`:`Параллельный минор тональности ${noteRussian(m[1])}${m[2]??""} мажор`;
 return undefined;
}
// Display-only language corrections: do not change stored questions, answer keys or assessment payloads.
const lvCorrections:Record<string,string> = {
  "Mazā sekunda šeit aptver 1 pustoņus.": "Mazā sekunda šajā piemērā aptver vienu pustoni.",
  "Mi mažoram ir 4 diēzu.": "Mi mažoram ir četri diēzi.",
  "La♭ mažoram ir 4 bemolu.": "La♭ mažoram ir četri bemoli.",
  "Si mažoram ir 5 diēzu.": "Si mažoram ir pieci diēzi.",
  "Re♭ mažoram ir 5 bemolu.": "Re♭ mažoram ir pieci bemoli.",
  "Fa♯ mažoram ir 6 diēzu.": "Fa♯ mažoram ir seši diēzi.",
  "Do♭ mažoram ir 7 bemolu.": "Do♭ mažoram ir septiņi bemoli.",
  "La mažoram ir 3 diēzu.": "La mažoram ir trīs diēzi.",
  "Skaņkārtai joniskā ir šāda pustoņu struktūra no tonikas.": "Joniskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Skaņkārtai doriskā ir šāda pustoņu struktūra no tonikas.": "Doriskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Skaņkārtai lokriskā ir šāda pustoņu struktūra no tonikas.": "Lokriskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Skaņkārtai līdiskā ir šāda pustoņu struktūra no tonikas.": "Līdiskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Skaņkārtai frīģiskā ir šāda pustoņu struktūra no tonikas.": "Frīģiskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Skaņkārtai miksolīdiskā ir šāda pustoņu struktūra no tonikas.": "Miksolīdiskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Skaņkārtai eoliskā ir šāda pustoņu struktūra no tonikas.": "Eoliskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.",
  "Noklausies tonalitāti un pēdējo vienu skaņu. Vai pēdējā skaņa ir noturīga?": "Noklausies tonalitāti un tad vienu skaņu. Vai pēdējā skaņa ir noturīga?"
};
function latvianDisplayText(text:string) { return lvCorrections[text] ?? text; }
export function lookupLearningPathQuestionText(text:string,language:Language):string|undefined {
 if(language==="lv")return latvianDisplayText(text);
 return exact(text,language)??generated(text,language);
}
export function localizeLearningPathQuestion(q:Question, language:Language) {
 const label=(value:string)=>{
  // Same canonical word can require a different grammatical gender or noun in context.
  if(q.prompt==="Noklausies divas sitienu grupas. Kura ir ātrāka?"){
   if(value==="Pirmais")return language==="lv"?"Pirmā":language==="ru"?"Первая группа":"First group";
   if(value==="Otrais")return language==="lv"?"Otrā":language==="ru"?"Вторая группа":"Second group";
  }
  if(q.prompt==="Kurā sitienu grupā temps ir ātrāks?"){
   if(value==="Pirmajā")return language==="lv"?"Pirmajā":language==="ru"?"В первой группе":"In the first group";
   if(value==="Otrajā")return language==="lv"?"Otrajā":language==="ru"?"Во второй группе":"In the second group";
  }
  return lookupLearningPathQuestionText(value,language)??value;
 };
 return {prompt:label(q.prompt), feedback:label(q.feedback), answer:label(q.answer), optionLabel:label};
}
export function hasLearningPathQuestionLocalization(q:Question,language:Language):boolean{
 return [q.prompt,q.feedback,q.answer,...q.options].every(s=>lookupLearningPathQuestionText(s,language)!==undefined);
}
