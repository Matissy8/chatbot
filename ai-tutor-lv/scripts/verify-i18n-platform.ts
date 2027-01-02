import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { translate, type Language } from "../lib/i18n";
import { interfaceMetadata, interfacePageTitle, readInterfaceLanguage } from "../lib/interface-language";
import { gradeLabel } from "../lib/grade-levels";
import { formatDays, formatStreakDays } from "../lib/format-utils";
import { guestPracticeQuestions } from "../lib/practice-data";
import { guestQuickQuiz } from "../lib/music-learning-data";
import { MUSIC_DUEL_TERMS } from "../lib/music-terms-duel";
import { LISTENING_PACKS } from "../lib/topic-listening-packs";
import { subjects, moduleKey } from "../lib/learning-path-curriculum";
import { lessons } from "../lib/learning-path-lessons";
import { correct, validAnswer } from "../lib/learning-path-engine";
import { learningSubjectTitle, learningSubjectDescription, learningModuleTitle, hasLearningModuleLocalization, hasLearningSubjectLocalization, learningPathUIKeys, learningPathText, learningPathGradeLabel } from "../lib/learning-path-localization";
import { getReadingGuide, localizedRecap, readingTables, getReadingTable, readingRhythms, getReadingRhythm, readingReferences } from "../lib/learning-path-reading";
import { TheoryReading } from "../components/learning/TheoryReading";
import { localizeLearningPathQuestion, hasLearningPathQuestionLocalization } from "../lib/learning-path-question-localization";
import { flashcards } from "../lib/flashcards-catalog";
import { localizedFlashcard, flashcardCountLabel } from "../lib/flashcard-localization";
import { glossaryEntries, localizedGlossary, searchMusicCards } from "../lib/flashcard-glossary";
import { resolveReplyLanguage } from "../lib/music/detect-language";

const langs:Language[]=["lv","en","ru"];
const foreign=["en","ru"] as const;
const checks:{name:string;passed:boolean;detail:string}[]=[];
function cycle(name:string, run:()=>string) {
  try { const detail=run();checks.push({name,passed:true,detail});console.log("PASS",name,detail); }
  catch(error) { const detail=error instanceof Error?error.message:String(error);checks.push({name,passed:false,detail});console.error("FAIL",name,detail); }
}
const lvLetters=/[āčēģīķļņšūž]/i;
const isText=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0&&!/[\uFFFD\u0000]/.test(v);
function walk(n:ts.Node,fn:(v:ts.Node)=>void){fn(n);n.forEachChild(c=>walk(c,fn))}
const read=(p:string)=>fs.readFileSync(p,"utf8");
const parse=(p:string)=>ts.createSourceFile(p,read(p),ts.ScriptTarget.Latest,true,p.endsWith(".tsx")?ts.ScriptKind.TSX:ts.ScriptKind.TS);
const dict:Record<"en"|"ru",Map<string,string>>={en:new Map(),ru:new Map()};
let duplicate=0;
walk(parse("lib/i18n.ts"),n=>{
  if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.name.text==="translations"&&n.initializer&&ts.isObjectLiteralExpression(n.initializer)){
    for(const entry of n.initializer.properties){
      if(!ts.isPropertyAssignment(entry)||!ts.isObjectLiteralExpression(entry.initializer))continue;
      const language=entry.name.getText() as "en"|"ru";
      if(!dict[language])continue;
      for(const row of entry.initializer.properties){
        if(!ts.isPropertyAssignment(row)||!ts.isStringLiteralLike(row.name)||!ts.isStringLiteralLike(row.initializer))continue;
        if(dict[language].has(row.name.text))duplicate++;
        dict[language].set(row.name.text,row.initializer.text);
      }
    }
  }
});
function files(dir:string):string[]{return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):/\.tsx?$/.test(e.name)?[path.join(dir,e.name)]:[]);}
let staticCalls=0, conditional=0;
const staticMissing:string[]=[],conditionalMissing:string[]=[],rawUi:string[]=[],localMapsMissing:string[]=[];
for(const f of ["app","components","lib"].flatMap(files)){
  const a=parse(f), wrappers=new Set<string>();
  walk(a,n=>{
    if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.initializer&&(ts.isArrowFunction(n.initializer)||ts.isFunctionExpression(n.initializer))&&n.initializer.getText(a).includes("translate("))wrappers.add(n.name.text);
  });
  const leaf=(n:ts.Expression):ts.StringLiteralLike[]=>ts.isStringLiteralLike(n)?[n]:ts.isConditionalExpression(n)?[...leaf(n.whenTrue),...leaf(n.whenFalse)]:ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.QuestionQuestionToken?[...leaf(n.left),...leaf(n.right)]:[];
  walk(a,n=>{
    if(ts.isCallExpression(n)){
      const id=n.expression.getText(a),arg=id==="translate"?n.arguments[1]:wrappers.has(id)?n.arguments[0]:undefined;
      if(arg&&ts.isStringLiteralLike(arg)){
        staticCalls++;
        if(!dict.en.has(arg.text)||!dict.ru.has(arg.text))staticMissing.push(f+":"+arg.text);
      }else if(arg)for(const l of leaf(arg)){
        conditional++;
        if(lvLetters.test(l.text)&&(!dict.en.has(l.text)||!dict.ru.has(l.text)))conditionalMissing.push(f+":"+l.text);
      }
    }
    let raw:string|undefined;
    if(ts.isJsxText(n))raw=n.getText(a).trim();
    else if(ts.isStringLiteralLike(n)&&ts.isJsxAttribute(n.parent)&&/^(aria-label|alt|placeholder|title)$/.test(n.parent.name.getText(a)))raw=n.text;
    if(raw&&lvLetters.test(raw))rawUi.push(f+":"+raw);
    if(ts.isObjectLiteralExpression(n)){
      const p=new Map(n.properties.filter(ts.isPropertyAssignment).map(v=>[v.name.getText(a).replace(/['"]/g,""),v.initializer]));
      const o=langs.map(l=>p.get(l));
      if(o.every((v):v is ts.ObjectLiteralExpression=>!!v&&ts.isObjectLiteralExpression(v))){
        const keys=o.map(v=>v.properties.filter(ts.isPropertyAssignment).map(x=>x.name.getText(a)).sort().join("|"));
        if(new Set(keys).size!==1)localMapsMissing.push(f+":"+a.getLineAndCharacterOfPosition(n.getStart(a)).line);
      }
    }
  });
}
cycle("01 dictionary key parity",()=>{assert.equal(duplicate,0);assert.deepEqual([...dict.en.keys()].sort(),[...dict.ru.keys()].sort());assert(dict.en.size>1000);return `${dict.en.size} paired keys, no duplicate keys`;});
cycle("02 dictionary text and named placeholders",()=>{for(const l of foreign)for(const [k,v] of dict[l]){assert(isText(v),l+":"+k);const slots=(s:string)=>[...s.matchAll(/\{[a-zA-Z0-9_]+\}/g)].map(x=>x[0]).sort();assert.deepEqual(slots(k),slots(v),l+":"+k);}return `${2*dict.en.size} values checked`;});
cycle("03 exact dictionary call coverage",()=>{assert.deepEqual(staticMissing,[]);return `${staticCalls} calls`;});
cycle("04 conditional dictionary coverage",()=>{assert.deepEqual(conditionalMissing,[]);return `${conditional} branch strings`;});
cycle("05 parallel local maps and direct UI text",()=>{assert.deepEqual(localMapsMissing,[]);assert.deepEqual(rawUi,[]);return "No untranslated raw JSX candidate with Latvian diacritics; parallel maps match";});
cycle("06 initial locale and invalid selection",()=>{for(const l of langs){assert.equal(readInterfaceLanguage(l),l);assert.equal(readInterfaceLanguage(l.toUpperCase()),l);}for(const v of [undefined,null,123,"fr","<script>","en-us"])assert.equal(readInterfaceLanguage(v),"lv");for(const [message,ui,expected] of [["What is Latvian music history?","en","en"],["Kā izskaidrot angļu raga tembru?","lv","lv"],["Explain in English what the Latvian term solfedžo means.","en","en"],["Объясни по-латышски, что такое тоника.","ru","lv"]] as const)assert.equal(resolveReplyLanguage(message,ui),expected);return "12 selection and 4 reply-language cases";});
cycle("07 page titles and metadata",()=>{for(const l of langs){for(const p of ["/","/sakumlapa","/help","/privacy","/learning-path","/chat"]){assert(isText(interfacePageTitle(p,l)));if(l!=="lv")assert.notEqual(interfacePageTitle(p,l),interfacePageTitle(p,"lv"));}assert(isText(interfaceMetadata[l].description));}return "18 page titles, 3 descriptions";});
cycle("08 grade and course wording",()=>{for(let n=1;n<=12;n++){const roman=["I","II","III","IV"][n-9];assert.equal(gradeLabel(n,"klase",true,"kurss"),n<=8?`${n}. klase`:`${n}. klase (${roman} kurss)`);assert.equal(gradeLabel(n,"grade",true,"course"),n<=8?`Grade ${n}`:`Grade ${n} (Year ${roman})`);assert.equal(gradeLabel(n,"класс",true,"курс"),n<=8?`${n}-й класс`:`${n}-й класс (${roman} курс)`);for(const l of langs)assert(isText(learningPathGradeLabel(n,l)));}return "72 grade/course labels";});
cycle("09 number agreement",()=>{const days:[number,string,string,string][]=[[0,"0 dienu","0 days","0 дней"],[1,"1 diena","1 day","1 день"],[2,"2 dienas","2 days","2 дня"],[4,"4 dienas","4 days","4 дня"],[5,"5 dienas","5 days","5 дней"],[10,"10 dienu","10 days","10 дней"],[11,"11 dienu","11 days","11 дней"],[12,"12 dienu","12 days","12 дней"],[14,"14 dienu","14 days","14 дней"],[19,"19 dienu","19 days","19 дней"],[21,"21 diena","21 days","21 день"],[22,"22 dienas","22 days","22 дня"],[111,"111 dienu","111 days","111 дней"]];for(const [n,...expected] of days)langs.forEach((l,i)=>assert.equal(formatDays(n,l),expected[i]));assert.equal(formatStreakDays(21,"en"),"21-day streak");assert.equal(flashcardCountLabel(8,"ru","chapters"),"учебных разделов");return "39 day, 2 streak/chapter fixtures";});
type SeedRow={id:string;question:string;options:string[];explanation:string};
function checkSeed(rows:SeedRow[],expected:number){assert.equal(rows.length,expected);const missing:string[]=[];for(const q of rows)for(const s of [q.question,...q.options,q.explanation])if(lvLetters.test(s)&&foreign.some(l=>translate(l,s)===s))missing.push(q.id+":"+s);assert.deepEqual(missing,[]);return `${rows.length} items; no untranslated Latvian-diacritic fields`;}
const practiceRows=[...read("supabase/schema_practice.sql").matchAll(/^\('([^']+)','([^']+)','([^']+)','([^']+)','(\[.*?\])',(\d+),'([^']+)'\)[,;]?/gm)].map(m=>({id:m[1],question:m[4],options:JSON.parse(m[5]),explanation:m[7]}));
const quickRows=[...read("supabase/schema_learning_features.sql").matchAll(/^\s*\('([^']+)',\s*'([^']+)',\s*'(\[.*?\])',\s*(\d+),\s*'([^']+)'\)[,;]?/gm)].map(m=>({id:m[1],question:m[2],options:JSON.parse(m[3]),explanation:m[5]}));
cycle("10 registered practice seed",()=>checkSeed(practiceRows,48));
cycle("11 registered quick quiz seed",()=>checkSeed(quickRows,12));
cycle("12 guest question banks",()=>checkSeed([...Object.values(guestPracticeQuestions).flatMap(Object.values).flat(),...guestQuickQuiz].map(q=>({...q,explanation:q.explanation??""})),13));
cycle("13 Italian term duel",()=>{assert.equal(MUSIC_DUEL_TERMS.length,100);for(const t of MUSIC_DUEL_TERMS)for(const l of langs)assert(isText(t.translations[l]));return "100 terms × 3";});
cycle("14 listening labels and explanations",()=>{let n=0;for(const ts of Object.values(LISTENING_PACKS))for(const t of ts){for(const v of [t.composer,t.work,t.section,t.theme,t.feature])if(v){for(const l of langs)assert(isText(v.label[l]),t.id+":"+l);n++;}if(t.explanation){for(const l of langs)assert(isText(t.explanation[l]));n++;}}return `${n} localized fields`;});

cycle("15 curriculum and learning UI",()=>{assert.equal(subjects.length,6);let count=0;for(const s of subjects){assert(hasLearningSubjectLocalization(s.id));for(const l of langs){assert(isText(learningSubjectTitle(s,l)));assert(isText(learningSubjectDescription(s,l)));}for(const m of s.modules){const key=moduleKey(s.id,m.id);assert(hasLearningModuleLocalization(key),key);for(const l of langs)assert(isText(learningModuleTitle(key,m,l)));count++;}}assert.equal(count,83);for(const k of learningPathUIKeys)for(const l of langs)assert(isText(learningPathText(l,k)),k+":"+l);return `${count} titles, 6 subject descriptions, ${learningPathUIKeys.length} labels ×3`;});
const keys=subjects.flatMap(s=>s.modules.map(m=>moduleKey(s.id,m.id)));
cycle("16 theory text structure",()=>{let sections=0, recapFields=0;for(const key of keys){const base=getReadingGuide(key,"lv");assert(base,key);sections+=base.sections.length;const sourceRecap=lessons[key].theory;recapFields+=sourceRecap.length;for(const l of foreign){const recap=localizedRecap(key,sourceRecap,l);assert.equal(recap.length,sourceRecap.length,key+":"+l+": recap length");assert(recap.every(isText));assert(recap.every((x,i)=>x!==sourceRecap[i]),key+":"+l+": untranslated recap");const g=getReadingGuide(key,l);assert(g,key+":"+l);assert.equal(g.sections.length,base.sections.length,key+":"+l);for(const field of ["goal","example","pitfall"] as const){assert(isText(g[field]),key+":"+l+":"+field);assert.notEqual(g[field],base[field],key+":"+l+":"+field);}for(let i=0;i<g.sections.length;i++){assert(isText(g.sections[i].title));assert(isText(g.sections[i].text));assert.notEqual(g.sections[i].text,base.sections[i].text,key+":"+l+":"+i);}assert(isText(g.selfCheck.question));assert(isText(g.selfCheck.answer));assert.notEqual(g.selfCheck.question,base.selfCheck.question,key+":"+l);}}assert.equal(sections,199);assert.equal(recapFields,146);return `${keys.length} guides, ${sections} sections and ${recapFields} recap fields ×3`;});
cycle("17 localized reading tables, diagrams and rendered pages",()=>{let n=0;for(const key of keys){for(const l of langs){const html=renderToStaticMarkup(createElement(TheoryReading,{lessonKey:key,lesson:lessons[key],language:l}));assert(html.includes('data-testid="learning-path-reading"'),key+":"+l);assert(html.includes('lang="'+l+'"'),key+":"+l+" reader lang");if(l!=="lv")assert(!html.includes('lang="lv"'),key+":"+l+" nested Latvian language");const refs=readingReferences(key,l);assert(refs.length>0&&refs.every(r=>isText(r.label)&&r.href.startsWith("https:")));}n++;}for(const key of Object.keys(readingTables)){const base=getReadingTable(key,"lv");assert(base);for(const l of foreign){const t=getReadingTable(key,l);assert(t,key+":"+l);assert.equal(t.rows.length,base.rows.length);assert.notEqual(t.caption,base.caption,key+":"+l);assert(t.rows.flat().every(isText));}}for(const key of Object.keys(readingRhythms)){const base=getReadingRhythm(key,"lv");assert(base,key);for(const l of foreign){const r=getReadingRhythm(key,l);assert(r,key+":"+l);assert.equal(r.meter,base.meter);assert.notEqual(r.caption,base.caption,key+":"+l);}}return `${n*3} SSR views; ${Object.keys(readingTables).length} tables; ${Object.keys(readingRhythms).length} rhythm diagrams`;});
cycle("18 localized assessment and unchanged grading",()=>{let qCount=0;const failures:string[]=[];for(const [key,lesson] of Object.entries(lessons))for(const phase of ["practice","check","retry"] as const)for(const q of lesson[phase]){qCount++;assert(correct(q,q.answer),key+":"+q.id);assert(validAnswer(q,q.answer),key+":"+q.id);for(const l of foreign){if(!hasLearningPathQuestionLocalization(q,l))failures.push(key+":"+phase+":"+q.id+":"+l);const copy=localizeLearningPathQuestion(q,l);assert(isText(copy.prompt)&&isText(copy.feedback)&&isText(copy.answer),key+":"+q.id+":"+l);const labels=q.options.map(v=>copy.optionLabel(v));if(new Set(labels).size!==labels.length)failures.push(key+":"+q.id+":"+l+": duplicate display options");assert.equal(correct(q,q.answer),true);}}assert.equal(qCount,1284);assert.deepEqual(failures,[]);return `${qCount*2} foreign versions; canonical answers preserved`;});
cycle("19 flashcard content coverage",()=>{assert.equal(flashcards.length,1000);let misses:string[]=[];for(const c of flashcards)for(const l of foreign){const v=localizedFlashcard(c,l);if(!v.complete||v.language!==l||!isText(v.term)||!isText(v.definition)||(c.example&&!isText(v.example)))misses.push(c.id+":"+l);}assert.deepEqual(misses,[]);return "2,000 complete foreign-language cards";});
cycle("20 glossary and localized search",()=>{assert.equal(glossaryEntries.length,138);for(const g of glossaryEntries)for(const l of foreign){const v=localizedGlossary(g,l);assert(isText(v.term)&&isText(v.definition),g.id+":"+l);assert.notEqual(v.definition,g.definition,g.id+":"+l);}for(const [q,l] of [["tīra kvinta","lv"],["perfect fifth","en"],["чистая квинта","ru"]] as const){const r=searchMusicCards(q,l);assert(r.terms.length>0,q);}return "276 foreign glossary definitions, search in three languages";});

const failed=checks.filter(c=>!c.passed);
console.log(JSON.stringify({total:checks.length,passed:checks.length-failed.length,failed},null,2));
if(failed.length)process.exitCode=1;
