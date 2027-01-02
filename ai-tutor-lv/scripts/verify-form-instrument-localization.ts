import assert from "node:assert/strict";
import dictionary from "../lib/learning-path-question-localization-form-instruments.json";
import { subjects, moduleKey } from "../lib/learning-path-curriculum";
import { lessons } from "../lib/learning-path-lessons";
import { hasLearningPathQuestionLocalization, localizeLearningPathQuestion } from "../lib/learning-path-question-localization";

const langs = ["lv", "en", "ru"] as const;
const selected = subjects.filter(s => s.id === "form" || s.id === "instrumentation");
const questions = selected.flatMap(s => s.modules.flatMap(m => {
  const key = moduleKey(s.id,m.id), lesson = lessons[key];
  return [...lesson.practice,...lesson.check,...lesson.retry].map(q => ({key,q}));
}));
const normalize = (s:string) => s.trim().toLocaleLowerCase().replace(/[\s…]+/g," ").replace(/[.!?]+$/,"");
assert.equal(questions.length, 138);
assert.equal(Object.keys(dictionary).length, 400);
const numbers = (s:string) => [...s.matchAll(/\d+/g)].map(x => x[0]).sort().join(",");
for (const [source, translations] of Object.entries(dictionary)) {
  assert.equal(translations.length,2,source);
  const [en,ru]=translations;
  assert.ok(en?.trim() && ru?.trim(),source);
  assert.doesNotMatch(en,/[āčēģīķļņšūžА-Яа-яЁё]/u,source);
  assert.doesNotMatch(ru,/[āčēģīķļņšūž]/iu,source);
  assert.equal(numbers(source),numbers(en),source+" EN numeric preservation");
  assert.equal(numbers(source),numbers(ru),source+" RU numeric preservation");
}
for (const {key,q} of questions) for (const lang of langs) {
  assert.ok(hasLearningPathQuestionLocalization(q,lang),key+" "+q.id+" "+lang);
  const result=localizeLearningPathQuestion(q,lang),options=q.options.map(result.optionLabel);
  assert.equal(new Set(options.map(normalize)).size, options.length,key+" "+q.id+" duplicate translated options");
  if (options.length) assert.equal(options.map(normalize).filter(s=>s===normalize(result.answer)).length,1,key+" "+q.id+" answer identity");
  if (lang==="lv") assert.deepEqual([result.prompt,result.feedback,result.answer,...options],[q.prompt,q.feedback,q.answer,...q.options],key+" "+q.id+" LV unchanged");
}

// Form terminology and hierarchy are meaning-specific, not automatic literal translations.
assert.equal(dictionary["Reprīzes divdaļu"][0],"Rounded binary");
assert.equal(dictionary["Saliktā trijdaļu forma"][0],"Compound ternary form");
assert.equal(dictionary["Paralēlais mažors"][0],"The relative major");
assert.equal(dictionary["Izstrādājums"][1],"Разработка");
assert.match(dictionary["Kas ir sonātes cikls?"][0],/sonata cycle/i);
assert.match(dictionary["Vienmēr tā paša nosaukuma minors"][1],/одноимённый минор/);
assert.match(dictionary["A–A1–A2–A3: kāda forma?"][0],/A–A1–A2–A3/);

// Instrument families, playing technique and school-specific note labels.
assert.deepEqual(dictionary["Stīgu lociņinstruments"],["Bowed string instrument","Струнный смычковый инструмент"]);
assert.deepEqual(dictionary["Stīgu strinkšķināminstruments"],["Plucked string instrument","Струнный щипковый инструмент"]);
assert.match(dictionary["Ģitāra, kokle un arfa ir stīgu strinkšķināminstrumenti: stīgas ieskandina galvenokārt ar pirkstiem vai mediatoru."][0],/plucked string instruments/);
assert.match(dictionary["Obojai un fagotam ir dubultmēlīte, klarnetei un saksofonam viena mēlīte; flauta iztiek bez mēlītes."][1],/двойную трость.*одинарную/);
assert.match(dictionary["Trompetes senza sordino norāda..."][0],/Senza sordino/);

// Independently recompute the 15 transposition items from source note name and instrument.
const semitones:Record<string,number>={Do:0,Re:2,Mi:4,Fa:5,Sol:7,La:9,Si:11};
function midi(value:string) {
  const m=/(Do|Re|Mi|Fa|Sol|La|Si)(♭|♯)?(\d+)/u.exec(value);
  assert.ok(m,value);
  return (Number(m[3])+1)*12+semitones[m[1]]+(m[2]==="♭"?-1:m[2]==="♯"?1:0);
}
const trans=questions.filter(({key})=>key==="instrumentation:transposition");
assert.equal(trans.length,15);
for (const {q} of trans) {
  const offset=q.prompt.includes("B♭")?-2:q.prompt.includes("E♭")?-9:q.prompt.includes("mežragam")||q.prompt.includes("Angļu ragam")?-7:q.prompt.includes("Pikolo")?12:q.prompt.includes("Kontrabasam")?-12:NaN;
  assert.ok(Number.isFinite(offset),q.prompt);
  const expected=midi(q.prompt)+(q.prompt.startsWith("Koncertskaņa")?-offset:offset);
  assert.equal(midi(q.answer),expected,q.prompt);
  const localized=localizeLearningPathQuestion(q,"en");
  assert.equal(midi(localized.prompt),midi(q.prompt),q.prompt+" EN input");
  assert.equal(midi(localized.answer),expected,q.prompt+" EN answer");
  const ru=localizeLearningPathQuestion(q,"ru");
  const map:Record<string,string>={"До":"Do","Ре":"Re","Ми":"Mi","Фа":"Fa","Соль":"Sol","Ля":"La","Си":"Si"};
  const reverse=(s:string)=>s.replace(/(?:До|Ре|Ми|Фа|Соль|Ля|Си)(?=[♯♭]?\d)/gu,v=>map[v]);
  assert.equal(midi(reverse(ru.prompt)),midi(q.prompt),q.prompt+" RU input");
  assert.equal(midi(reverse(ru.answer)),expected,q.prompt+" RU answer");
}
console.log("PASS 400 exact pairs / 800 translations, 138 questions × 3 languages (414), unique options and original LV, numeric preservation, form/sonata terminology, instrument families/technique, 15 transposition items × 3 languages.");
