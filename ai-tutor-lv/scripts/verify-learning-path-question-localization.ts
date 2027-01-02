import assert from "node:assert/strict";
import { lessons } from "../lib/learning-path-lessons";
import { correct, shuffledOptions, assess } from "../lib/learning-path-engine";
import { hasLearningPathQuestionLocalization, localizeLearningPathQuestion, lookupLearningPathQuestionText } from "../lib/learning-path-question-localization";
import type { Language } from "../lib/i18n";
const keys = Object.keys(lessons);
const langs = ["lv","en","ru"] as const;
let count=0, optionCount=0, checks=0;
for(const [key,lesson] of Object.entries(lessons)) {
 for(const phase of ["practice","check","retry"] as const){
  const canonical=lesson[phase];
  const snapshot=JSON.stringify(canonical);
  for(const q of canonical){
   count++;
   for(const lang of langs){
    const text=localizeLearningPathQuestion(q,lang);
    assert.ok(hasLearningPathQuestionLocalization(q,lang),`${key} ${q.id} ${lang}: missing translation`);
    assert.ok(text.prompt.trim()&&text.feedback.trim()&&text.answer.trim());
    const options=q.options.map(text.optionLabel);
    assert.equal(new Set(options).size,options.length,`${key} ${q.id} ${lang}: ambiguous translated options`);
    assert.ok(options.every(s=>s.trim()&&!s.includes("undefined")));
    assert.equal(text.answer,text.optionLabel(q.answer));
    assert.deepEqual(new Set(shuffledOptions(q,"localization")),new Set(q.options));
    // Grading uses original keys and never translated option labels.
    for(const option of q.options){assert.equal(correct(q,option),option===q.answer,`${key} ${q.id} canonical grading`);optionCount++;}
    checks++;
   }
  }
  assert.equal(assess(canonical,Object.fromEntries(canonical.map(q=>[q.id,q.answer]))).score,canonical.length);
  assert.equal(JSON.stringify(canonical),snapshot,"Localization mutated question data");
 }
}
assert.equal(count,1284);
const lookup=(s:string,l:Language)=>lookupLearningPathQuestionText(s,l);
assert.equal(lookup("Si♭","ru"),"Си♭");
assert.equal(lookup("Si♭","en"),"Si♭");
assert.equal(lookup("H","ru"),"H"); // Latvian music-school convention, not a replaced pitch letter
assert.equal(lookup("Do♮","ru"),"До♮");
assert.equal(lookup("Mi–Fa","ru"),"Ми–Фа");
assert.equal(lookup("1,5","en"),"1.5");
assert.equal(lookup("1,5","ru"),"1,5");
assert.equal(lookup("pl4","ru"),"pl4");
assert.equal(lookup("M53","en"),"M53");
assert.equal(lookup("m53","en"),"m53");
for(const n of [1,2,3,4,5,11,12,13,14,21,22,25]){
 const ru=lookup(`Šajā piemērā bija ${n} sitieni. Skaiti katru pēc kārtas.`,"ru");
 const r=n%100>=11&&n%100<=14?"ударов":n%10===1?"удар":[2,3,4].includes(n%10)?"удара":"ударов";
 assert.ok(ru?.includes(`${n} ${r}.`));
}
assert.equal(lookup("Mazā sekunda šeit aptver 1 pustoņus.","ru"),"Малая секунда здесь охватывает 1 полутон.");
assert.equal(lookup("Tīrā prīma šeit aptver 0 pustoņus.","ru"),"Чистая прима здесь охватывает 0 полутонов.");
assert.equal(lookup("Mazā sekunda šeit aptver 1 pustoņus.","en"),"Minor second spans 1 semitone here.");
assert.equal(lookup("Mazā sekunda šeit aptver 1 pustoņus.","lv"),"Mazā sekunda šajā piemērā aptver vienu pustoni.");
assert.equal(lookup("La mažoram ir 3 diēzu.","lv"),"La mažoram ir trīs diēzi.");
assert.equal(lookup("Skaņkārtai joniskā ir šāda pustoņu struktūra no tonikas.","lv"),"Joniskajā skaņkārtā skaņu attālumi no tonikas pustoņos ir šādi.");
assert.equal(lookup("Lielā nona","en"),"Major ninth");
assert.equal(lookup("Lielā nona","ru"),"Большая нона");
assert.equal(lookup("Mazais mažora septakords","en"),"Dominant-type seventh chord");
assert.equal(lookup("Lielais minora septakords","en"),"Minor-major seventh chord");
const pulse=lessons["solfedzo:pulse"].practice.find(q=>q.prompt==="Noklausies divas sitienu grupas. Kura ir ātrāka?")!;
assert.equal(localizeLearningPathQuestion(pulse,"lv").optionLabel("Pirmais"),"Pirmā");
assert.equal(localizeLearningPathQuestion(pulse,"ru").optionLabel("Pirmais"),"Первая группа");
assert.equal(localizeLearningPathQuestion(pulse,"ru").optionLabel("Otrais"),"Вторая группа");
const group=lessons["history:elements"].practice.find(q=>q.prompt==="Kurā sitienu grupā temps ir ātrāks?")!;
assert.equal(localizeLearningPathQuestion(group,"ru").optionLabel("Otrajā"),"Во второй группе");
assert.equal(localizeLearningPathQuestion(group,"en").optionLabel("Otrajā"),"In the second group");
const period=lessons["form:period"].check.find(q=>q.prompt==="Kurā teikumā bieži ir pilnīgāka noslēguma kadence?")!;
assert.equal(localizeLearningPathQuestion(period,"ru").optionLabel("Otrajā"),"Во втором");
assert.ok(lookup("♩ (ceturtdaļnots) + ♪ (astotdaļnots) + ♪ (astotdaļnots)","en")?.includes("quarter note"));
assert.ok(lookup("♩ (ceturtdaļnots) + ♪ (astotdaļnots) + ♪ (astotdaļnots)","ru")?.includes("четвертная нота"));
for(const q of lessons["theory:duration"].practice){
  if(/\? \(.+\)$/.test(q.prompt)){
    const en=localizeLearningPathQuestion(q,"en").prompt, ru=localizeLearningPathQuestion(q,"ru").prompt;
    assert.match(en,/\? \(.+\)$/);assert.match(ru,/\? \(.+\)$/);
    assert.notEqual(en,q.prompt);assert.notEqual(ru,q.prompt);
  }
}
console.log({lessons:keys.length,variants:count,localeQuestionChecks:checks,optionGradingChecks:optionCount,missing:0,duplicateLabels:0,canonicalMutation:0,grammarAndNotationRegression:"passed"});
