import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { subjects, moduleKey } from "../lib/learning-path-curriculum";
import { lessons } from "../lib/learning-path-lessons";
import { tapPatternsForLesson } from "../lib/learning-path-rhythm";
import {
  hasLearningModuleLocalization,
  hasLearningSubjectLocalization,
  learningModuleTitle,
  learningSubjectTitle,
  learningSubjectDescription,
  learningPathGradeLabel,
  learningPathText,
  learningPathUIKeys,
  learningRhythmFigure,
  learningRhythmTitle,
  localizeLearningPathError,
} from "../lib/learning-path-localization";
import { QuestionView } from "../components/learning/LearningPathQuestion";
import { LearningPathTapPractice } from "../components/learning/LearningPathTapPractice";
import { RhythmNotation } from "../components/learning/RhythmNotation";
import type { Language } from "../lib/i18n";
const languages:Language[]=["lv","en","ru"];
const keys=subjects.flatMap(s=>s.modules.map(m=>moduleKey(s.id,m.id)));
const fixtures:Record<string,string|number|null>={grade:12,year:"IV",subject:"Harmony",available:9,total:10,passed:7,index:3,first:4,missed:2,answer:"D7",line:2,space:3,count:4,matched:7,extra:1,mean:52,meter:"4/4",figures:"D7"};
for(const s of subjects){
  assert(hasLearningSubjectLocalization(s.id),s.id);
  for(const lang of languages){
    const title=learningSubjectTitle(s,lang);
    const description=learningSubjectDescription(s,lang);
    assert(title.trim()&&description.trim(),s.id+" subject text");
    if(lang==="lv"){assert.equal(title,s.title);assert.equal(description,s.description);}
    else{assert.notEqual(title,s.title,s.id);assert.notEqual(description,s.description,s.id);}
    for(const m of s.modules){
      const key=moduleKey(s.id,m.id);
      assert(hasLearningModuleLocalization(key),key);
      const label=learningModuleTitle(key,m,lang);
      assert(label.trim(),key);
      if(lang==="lv")assert.equal(label,m.title);
      else assert.notEqual(label,m.title,key+" translation");
      assert(learningPathGradeLabel(m.grade,lang).trim());
    }
  }
}
assert.equal(new Set(keys).size,keys.length,"Unique curriculum identifiers");
const patterns=keys.flatMap(tapPatternsForLesson);
const figures=[...new Set(Object.values(lessons).flatMap(l=>[...l.practice,...l.check,...l.retry]).flatMap(q=>q.rhythm??[]).concat(patterns.flatMap(p=>p.figures)))];
const knownErrors=[
  "Konta mācību ceļš vēl nav ieslēgts.","Sesija ir beigusies. Pieslēdzies vēlreiz.","Neizdevās ielādēt pārbaudīto mācību progresu.",
  "Nederīgi pārbaudes dati.","Neizdevās sākt zināšanu pārbaudi.","Nederīgas atbildes.","Pārbaudes sesija beigusies. Sāc tēmu no jauna.",
  "Pārbaudei ir nederīgas vai nepilnīgas atbildes.","Neizdevās pārbaudīt atbildes.","Atbilde aizņem pārāk ilgu laiku. Mēģini vēlreiz.",
  "Nav savienojuma ar serveri. Pārbaudi internetu un mēģini vēlreiz.","Servera kļūda. Mēģini vēlreiz pēc brīža.",
];
for(const lang of languages){
  for(const key of learningPathUIKeys){
    const value=learningPathText(lang,key,fixtures);
    assert(value.trim(),key);
    assert(!/\{\w+\}/.test(value),key+" unresolved placeholder");
    assert(!value.includes("—")||key==="beginnerStage","Unexpected absent substitution: "+key);
  }
  for(const e of knownErrors){
    const value=localizeLearningPathError(lang,e,"loadProgressError");
    if(lang==="lv")assert.equal(value,e);
    else{assert.notEqual(value,e);assert.notEqual(value,learningPathText(lang,"loadProgressError"));}
  }
  for(const p of patterns){
    const title=learningRhythmTitle(p,lang);
    if(lang==="lv")assert.equal(title,p.title);else assert.notEqual(title,p.title);
  }
  for(const f of figures){
    const name=learningRhythmFigure(f,lang);
    if(lang==="lv")assert.equal(name,f);else assert.notEqual(name,f);
  }
  const rhythm=renderToStaticMarkup(createElement(RhythmNotation,{rhythm:["vesela nots","punktēta pusnots","ceturtdaļpauze"],meter:"4/4",language:lang}));
  assert(rhythm.includes(learningRhythmFigure("vesela nots",lang)));
  assert(rhythm.includes(learningRhythmFigure("punktēta pusnots",lang)));
  assert(rhythm.includes(learningPathText(lang,"meterCaption",{meter:"4/4"}).trim()));
  const tap=renderToStaticMarkup(createElement(LearningPathTapPractice,{patterns,language:lang}));
  assert(tap.includes(learningPathText(lang,"rhythmPerform")));
  assert(tap.includes(learningPathText(lang,"startCount")));
  assert(tap.includes(learningPathText(lang,"tempo")));
  const q={id:"test",skill:"test",prompt:"Cik pustoņu ir vienā tonī?",answer:"2",options:[],feedback:"",inputKind:"number" as const,staffStep:0};
  const question=renderToStaticMarkup(createElement(QuestionView,{question:q,choice:"",setChoice:()=>{},disabled:false,seed:"0",language:lang}));
  assert(question.includes(learningPathText(lang,"enterNumber")));
  assert(question.includes(learningPathText(lang,"staffLine",{line:1})));
}
console.log("Learning-path UI localization:",subjects.length,"subjects,",keys.length,"topics,",learningPathUIKeys.length,"UI labels,",patterns.length,"patterns,",figures.length,"bank/pattern rhythm figures; all 3 languages.");
