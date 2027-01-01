import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TheoryReading } from "../components/learning/TheoryReading";
import { readingKeyboards } from "../components/learning/ReadingDiagrams";
import { subjects, moduleKey } from "../lib/learning-path-curriculum";
import { lessons } from "../lib/learning-path-lessons";
import { getReadingGuide, readingGuides, readingReferences, readingRhythms, readingTables } from "../lib/learning-path-reading";
import extra from "../lib/learning-path-reading-extra.json";

const keys=subjects.flatMap(s=>s.modules.map(m=>moduleKey(s.id,m.id)));
assert.deepEqual(Object.keys(readingGuides).sort(),keys.slice().sort(),"Every available topic has one article");
const goals=new Set<string>(), examples=new Set<string>(), questions=new Set<string>();
let words=0,sections=0;
const normalized=(text:string)=>text.toLowerCase().normalize("NFKC").replace(/\s+/g," ").trim();
for(const key of keys){
  const lesson=lessons[key];
  const guide=getReadingGuide(key);
  assert(lesson && guide,key);
  assert.equal(readingGuides[key].length,9,key);
  assert(guide.goal.length>=30,key+" goal");
  assert(guide.sections.length>=2,key+" sections");
  assert(guide.example.length>=45,key+" example");
  assert(guide.pitfall.length>=25,key+" pitfall");
  assert(guide.selfCheck.question.endsWith("?"),key+" self question");
  assert(guide.selfCheck.answer.length>2,key+" self answer");
  assert(!goals.has(guide.goal)&&!examples.has(guide.example)&&!questions.has(guide.selfCheck.question),key+" unique reading");
  goals.add(guide.goal);examples.add(guide.example);questions.add(guide.selfCheck.question);
  assert([...lesson.check,...lesson.retry].every(q=>normalized(q.prompt)!==normalized(guide.selfCheck.question)),key+" self-check not literally copied from graded prompts");
  const markup=renderToStaticMarkup(createElement(TheoryReading,{lessonKey:key,lesson}));
  assert(markup.includes('data-testid="learning-path-reading"'),key+" rendered article");
  assert.equal((markup.match(/data-testid="reading-section"/g)??[]).length,guide.sections.length,key+" rendered section count");
  assert(markup.includes('data-testid="reading-self-check"')&&!markup.includes("<details open"),key+" concealed self-check");
  assert(markup.includes("Papildu lasīšanai un avoti")&&markup.includes('lang="lv"')&&markup.includes("Saites atveras jaunā cilnē."),key+" reading references/language");
  if(readingKeyboards[key])assert(markup.includes('data-testid="reading-keyboard"'),key+" keyboard rendered");
  if(key==="theory:duration")assert(markup.includes('data-testid="reading-duration-legend"')&&markup.includes("veselpauze"),key+" five note/rest shapes shown");
  const local=[guide.goal,guide.example,guide.pitfall,guide.selfCheck.question,guide.selfCheck.answer,...guide.sections.flatMap(s=>[s.title,s.text])];
  for(const section of guide.sections)assert(section.title.length>=4&&section.text.length>=100,key+" substantive section");
  assert(local.every(t=>t===t.trim()&&!/\uFFFD|\bTODO\b|\bTBD\b/.test(t)),key+" no placeholders");
  words+=local.join(" ").split(/\s+/).length; sections+=guide.sections.length;
  assert(readingReferences(key).length>0,key+" further reading");
  for(const ref of readingReferences(key)){assert.equal(new URL(ref.href).protocol,"https:");assert(ref.label);}
}
for(const [key,value] of Object.entries(extra))assert(keys.includes(key)&&value.length>=2&&value.length%2===0&&value.every(v=>v.trim().length>0),key+" supplement");
for(const [key,value] of Object.entries(readingTables)){assert(keys.includes(key));assert(value.caption&&value.headers.length===2&&value.rows.length>=3&&value.rows.every(r=>r.length===2&&r.every(s=>s.trim())));}
const units:Record<string,number>={"vesela nots":4,"pusnots":2,"ceturtdaļnots":1,"astotdaļnots":.5,"sešpadsmitdaļnots":.25,"ceturtdaļpauze":1};
for(const [key,value] of Object.entries(readingRhythms)){
  assert(keys.includes(key),key);
  const [num,den]=value.meter.split("/").map(Number);
  const duration=value.rhythm.reduce((sum,n)=>{
    const dotted=n.startsWith("punktēta ");const base=n.replace("punktēta ","");
    assert(Object.hasOwn(units,base),key+":"+base);
    return sum+units[base]*(dotted?1.5:1);
  },0);
  assert.equal(duration,num*4/den,key+" example fills the meter");
}
assert(words>=10000,"Substantive reading");
for(const [key,diagram] of Object.entries(readingKeyboards)){assert(keys.includes(key));assert(diagram.caption.length>=30);assert(diagram.pitches.length>=2&&diagram.pitches.length===new Set(diagram.pitches).size&&diagram.pitches.every(p=>Number.isInteger(p)&&p>=0&&p<=12));}
assert.equal(sections,2*keys.length+Object.values(extra).reduce((n,v)=>n+v.length/2,0));
console.log(JSON.stringify({articles:keys.length,renderedArticles:keys.length,words,sections,tables:Object.keys(readingTables).length,rhythmDiagrams:Object.keys(readingRhythms).length,staffDiagrams:1,keyboardDiagrams:Object.keys(readingKeyboards).length,durationLegends:1,selfChecks:questions.size,questionBanks:Object.keys(lessons).length},null,2));
