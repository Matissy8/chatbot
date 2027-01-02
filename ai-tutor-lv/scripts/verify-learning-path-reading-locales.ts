import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TheoryReading } from "../components/learning/TheoryReading";
import { readingKeyboards } from "../components/learning/ReadingDiagrams";
import { lessons } from "../lib/learning-path-lessons";
import { getReadingGuide, getReadingTable, getReadingRhythm, readingGuideLanguage, readingGuides, readingReferences, readingRhythms, readingTables, readingText, localizedRecap } from "../lib/learning-path-reading";
import type { Language } from "../lib/i18n";
import extra from "../lib/learning-path-reading-extra.json";
import base from "../lib/learning-path-reading-localized.json";
import advanced from "../lib/learning-path-reading-localized-advanced.json";
import history from "../lib/learning-path-reading-localized-history.json";
import recap from "../lib/learning-path-recap-localized.json";
import recapAdvanced from "../lib/learning-path-recap-localized-advanced.json";
import recapHistory from "../lib/learning-path-recap-localized-history.json";
import labels from "../lib/learning-path-reading-labels.json";

const languages:Language[]=["lv","en","ru"];
const articleData={...base,...advanced,...history} as Record<string,{en:string[];ru:string[]}>;
const recapData={...recap,...recapAdvanced,...recapHistory} as Record<string,{en:string[];ru:string[]}>;
const keys=Object.keys(readingGuides).sort();
assert.deepEqual(Object.keys(articleData).sort(),keys,"all reading translations registered");
const wordCounts={lv:0,en:0,ru:0};
let rendered=0,sections=0,selfChecks=0,tableViews=0,references=0,rhythmViews=0,keyboardViews=0,recapCoverage=0,recapFields=0;
const valid=(s:string)=>Boolean(s.trim().length)&&s===s.trim()&&!/\uFFFD|\bTODO\b|\bTBD\b/.test(s);
const lvDiacritics=/[āčēģīķļņšūž]/i;
for(const key of keys){
 const source=getReadingGuide(key,"lv")!;
 const expected=9+((extra as Record<string,string[]>)[key]?.length??0);
 for(const language of languages){
  const lesson=lessons[key];
  const guide=getReadingGuide(key,language);
  assert(guide,key);
  assert.equal(readingGuideLanguage(key,language),language,key+": "+language+" reading available");
  assert.equal(guide.sections.length,source.sections.length,key+" section parity");
  assert(guide.selfCheck.question.endsWith("?"),key+" "+language+" question punctuation");
  if(language!=="lv"){
   const translated=articleData[key][language];assert.equal(translated.length,expected,key+" original slot count");
   assert(translated.every(valid),key+" clean translation");
   assert.notEqual(guide.goal,source.goal,key+" goal translated");
   assert(guide.sections.every((s,i)=>s.text!==source.sections[i].text&&s.title.length>0),key+" section translations");
   assert.notEqual(guide.example,source.example,key+" example translated");
   assert.notEqual(guide.pitfall,source.pitfall,key+" pitfall translated");
   assert.notEqual(guide.selfCheck.question,source.selfCheck.question,key+" self-check translated");
   const hasRecap=recapData[key]?.[language]?.length===lesson.theory.length;
   assert(hasRecap,key+" "+language+" exact recap available");
   if(hasRecap){
    assert(recapData[key][language].every(valid),key+" recap valid");
    assert.deepEqual(localizedRecap(key,lesson.theory,language),recapData[key][language]);
    recapCoverage++;recapFields+=lesson.theory.length;
   }
  }
  const texts=[guide.goal,guide.example,guide.pitfall,guide.selfCheck.question,guide.selfCheck.answer,...guide.sections.flatMap(s=>[s.title,s.text])];
  assert(texts.every(valid),key+" text cleanup");
  wordCounts[language]+=texts.join(" ").split(/\s+/).length;
  const markup=renderToStaticMarkup(createElement(TheoryReading,{lessonKey:key,lesson,language}));
  assert(markup.includes('data-testid="learning-path-reading"')&&markup.includes('lang="'+language+'"'),key+" correct article language");
  assert(!markup.includes("This topic is not yet available")&&!markup.includes("Перевод этой темы"),key+" no fallback");
  assert(markup.includes(readingText("Parādīt atbildi",language))&&markup.includes(readingText("Paslēpt atbildi",language)),key+" self-check controls");
  assert(!markup.includes("<details open"),key+" answer collapsed");
  assert.equal((markup.match(/data-testid="reading-section"/g)??[]).length,source.sections.length,key+" render section count");
  if(language!=="lv")assert(!markup.includes("Pārbaudi sevi")&&!markup.includes("Mācību mērķis")&&!markup.includes("Papildu lasīšanai un avoti"),key+" localized UI");
  sections+=source.sections.length;selfChecks++;rendered++;
  const table=getReadingTable(key,language);
  if(table){
   tableViews++;assert.equal(table.rows.length,readingTables[key].rows.length);
   for(const [a,b] of table.rows){assert(valid(a)&&valid(b)); if(language!=="lv")assert(!lvDiacritics.test(a+b),key+" untranslated table row: "+a+" | "+b)}
   if(language!=="lv")assert(!lvDiacritics.test(table.caption+" "+table.headers.join(" ")),key+" translated headings");
   assert(markup.includes('data-testid="reading-table"'));
  }
  const rhythm=getReadingRhythm(key,language);
  if(rhythm){rhythmViews++;assert.deepEqual(rhythm.rhythm,readingRhythms[key].rhythm);assert.equal(rhythm.meter,readingRhythms[key].meter);if(language!=="lv")assert.notEqual(rhythm.caption,readingRhythms[key].caption);}
  if(readingKeyboards[key]){
   keyboardViews++;assert(markup.includes('data-testid="reading-keyboard"'));
   if(language!=="lv")assert.notEqual(readingText(readingKeyboards[key].caption,language),readingKeyboards[key].caption,key+" keyboard caption");
  }
  const refs=readingReferences(key,language);references+=refs.length;
  assert.deepEqual(refs.map(r=>r.href),readingReferences(key,"lv").map(r=>r.href),key+" reference URLs unchanged");
  if(language!=="lv")for(const ref of refs)assert(!ref.label.includes("Nacionālā enciklopēdija")&&!ref.label.includes("angļu valodā"),key+" localized reference");
 }
}
for(const [key,item] of Object.entries(labels)){
 assert.equal(readingText(key,"en"),item.en);assert.equal(readingText(key,"ru"),item.ru);
 assert(valid(item.en)&&valid(item.ru));
}
// Review each invariant table token; untranslated prose must never pass as notation.
const invariant=new Set(["C","D","E","F","G","A","H","B","—","T53","T63","T64","D7","D65","D43","D2","A–B","A–B–A′","A(a–b–a) | B(c–d) | A(a–b–a)","A–B–A–C–A","A–A1–A2–A3","Rondo","Ostinato"]);
const tableTokens=[...new Set(Object.values(readingTables).flatMap(table=>[table.caption,...table.headers,...table.rows.flat()]))];
for(const l of ["en","ru"] as const)for(const value of tableTokens){
 if(readingText(value,l)===value)assert(invariant.has(value)||/^[\d\s,./–]+$/.test(value),l+" unlocalized table token: "+value);
}
const tableEn=getReadingTable("theory:letter-names","en")!,tableRu=getReadingTable("theory:letter-names","ru")!;
assert.deepEqual(tableEn.rows[6],["Si","H"]);
assert.equal(tableEn.rows[7][1],"B");assert.deepEqual(tableRu.rows[6],["Си","H"]);
assert.equal(readingText("Do–Mi–Sol","en"),"C–E–G");assert.equal(readingText("Do–Mi–Sol","ru"),"До–Ми–Соль");
assert.equal(readingText("0,25","en"),"0.25");assert.equal(readingText("0,25","ru"),"0,25");
assert.equal(getReadingTable("history:instruments","en")!.rows[0][0],"Bowed strings");assert.equal(getReadingTable("history:instruments","ru")!.rows[1][0],"Струнные щипковые");
assert(getReadingGuide("solfedzo:high-rhythm","en")!.sections[0].text.includes("20 sixteenths"));
assert(getReadingGuide("solfedzo:high-rhythm","ru")!.sections[0].text.includes("20 шестнадцатых"));
assert(getReadingGuide("theory:letter-names","en")!.sections[0].text.includes("H is B natural"));
assert(getReadingGuide("history:high-latvia","en")!.sections.some(s=>s.text.includes("29 May 1920")));
console.log(JSON.stringify({articles:keys.length,rendered,sections,selfChecks,tableViews,rhythmViews,keyboardViews,references,wordCounts,staticLabels:Object.keys(labels).length,recapFields,recapCoverage,recapExpected:keys.length*2},null,2));
