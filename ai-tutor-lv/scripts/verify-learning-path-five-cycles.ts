import assert from "node:assert/strict";
import {lessons,type Question,type Lesson} from "../lib/learning-path-lessons";
import {shuffledOptions,shuffledQuestions,assess} from "../lib/learning-path-engine";
import {asQuestion,readDraft,type Draft,readGuestCompleted} from "../lib/learning-path-session";
import {learningPathBankVersion as version} from "../lib/learning-path-feature";
const phases=["practice","check","retry"] as const;
let count=0;
const check=(label:string,run:()=>void)=>{run();count++;console.log("PASS "+label)};
const questions=(k:string)=>phases.flatMap(p=>lessons[k][p]);
const bySkill=(k:string,s:string)=>questions(k).filter(q=>q.skill===s);
for(const [key,skill,separator] of [["solfedzo:high-sequences",null," → "],["solfedzo:high-functions",null,"–"],["solfedzo:high-summary","sequence"," → "],["solfedzo:high-summary","functional","–"]] as const){
 for(const q of (skill?bySkill(key,skill):questions(key))){
  check(key+"/"+q.id+" every position is necessary",()=>{
   const right=q.answer.split(separator);assert.equal(right.length,3);const differing=q.options.filter(o=>o!==q.answer).map(o=>{const parts=o.split(separator);assert.equal(parts.length,3);return parts.flatMap((p,i)=>p===right[i]?[]:[i]);});
   assert.deepEqual(differing.sort((a,b)=>a[0]-b[0]),[[0],[1],[2]]);
  });
 }
}
const values:Record<string,number>={"⅓":1/3,"¼":.25,"½":.5,"1":1,"1½":1.5,"2":2};
const parse=(a:string)=>a.split(" + ").map(n=>values[n]);
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
for(const q of bySkill("solfedzo:rhythm-advanced","triplet")){
 check("true triplet "+q.id,()=>{
  const counts=parse(q.answer);assert(counts.filter(n=>n===1/3).length>=3);assert(Math.abs(sum(counts)-3)<1e-8);
  assert(q.options.every(o=>Math.abs(sum(parse(o))-3)<1e-8));assert(q.audio?.length===counts.length);
 });
}
for(const q of bySkill("solfedzo:rhythm-advanced","syncopated")){
 check("true syncopation "+q.id,()=>{
  const beats=parse(q.answer);let t=0,cross=false;for(const b of beats){if(t%1!==0&&Math.floor(t)!==Math.floor(t+b)&&t+b>Math.ceil(t))cross=true;t+=b;}assert(cross);assert.equal(sum(beats),4);assert(q.options.every(o=>sum(parse(o))===4));
 });
}
for(const k of ["solfedzo:high-degrees","solfedzo:triads-inversions","solfedzo:seventh","solfedzo:final"]){
 for(const phase of phases)check(k+" "+phase+" no duplicate audio stimulus",()=>{
  const aud=lessons[k][phase].filter(q=>q.audio).map(q=>JSON.stringify(q.audio));assert.equal(new Set(aud).size,aud.length);
 });
}
for(const n of [2,3,4,5,6]){
 check("question permutation coverage "+n,()=>{
  const base=Array.from({length:n},(_,i)=>({...lessons["history:instruments"].practice[0],id:"p"+i}));
  const seen=new Set<string>();for(let i=0;i<16384;i++)seen.add(shuffledQuestions(base,i).map(q=>q.id).join(","));
  assert.equal(seen.size,[1,1,2,6,24,120,720][n]);
 });
 check("choice permutation coverage "+n,()=>{
  const opts=Array.from({length:n},(_,i)=>String(i)),q:Question={...lessons["history:instruments"].practice[0],options:opts,answer:"1"};
  const seen=new Set<string>();for(let i=0;i<16384;i++)seen.add(shuffledOptions(q,"seed"+i).join(","));
  assert.equal(seen.size,[1,1,2,6,24,120,720][n]);assert.deepEqual(shuffledOptions(q,"resume"),shuffledOptions({...q,options:[...opts].reverse()},"resume"));
 });
}
check("version excludes inherited keys",()=>{assert.equal(version("__proto__"),1);assert.equal(version("constructor"),1);assert.equal(version("toString"),1);assert.deepEqual(readGuestCompleted(["constructor","__proto__"],k=>Object.hasOwn(lessons,k)),[])});
const uuid="11111111-1111-4111-8111-111111111111";const lesson=lessons["history:instruments"],numeric=lessons["theory:duration"];
const hide=(q:Question)=>asQuestion({...q,feedback:""});
function draft(l:Lesson,phase:Draft["phase"],remote:boolean,qs:Question[],missed:Question[]=[],next:Question[]=[],index=0,submitted=false):Draft{
 const initial=phase==="practice"||phase==="check";
 const missedIds=new Set(missed.map(q=>q.id));
 const pick=(q:Question)=>phase==="summary"&&missedIds.has(q.id)?q.options.find(x=>x!==q.answer)!:q.answer;
 const answers=Object.fromEntries(qs.slice(0,index+(submitted?1:0)).map(q=>[q.id,pick(q)]));
 return {phase,questions:remote&&["check","retry","summary"].includes(phase)?qs.map(hide):qs,index,answers,missed,first:initial?null:l.check.length-1,firstTotal:l.check.length,attemptId:remote&&phase!=="practice"?uuid:"",round:remote&&!initial?1:0,nextRemote:next.map(hide),cycle:2,choice:submitted?pick(qs[index]):"",submitted,retryRound:phase==="retry"?1:0};
}
let raw:string|null=null,denied=false;
Object.defineProperty(globalThis,"window",{configurable:true,value:{}});
Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{getItem:()=>{if(denied)throw new Error("storage denied");return raw;}}});
const load=(d:Draft,l:Lesson=lesson,remote=false)=>{raw=JSON.stringify(d);return readDraft("test",l,remote)};
const c=lesson.check,p=lesson.practice,r=lesson.retry,miss=[c[0]],prevRetry=[r[0]];
const validDrafts:[string,Draft,Lesson,boolean][]=[
 ["practice initial",draft(lesson,"practice",false,p),lesson,false],
 ["practice submitted",draft(lesson,"practice",false,p,[],[],0,true),lesson,false],
 ["practice partial after advance",draft(lesson,"practice",false,p,[],[],2),lesson,false],
 ["check partial",draft(lesson,"check",false,c,[],[],2),lesson,false],
 ["check submitted",draft(lesson,"check",true,c,[],[],2,true),lesson,true],
 ["remote numeric check",draft(numeric,"check",true,numeric.check,[],[],1),numeric,true],
 ["guest summary",draft(lesson,"summary",false,c,miss,[],c.length-1,true),lesson,false],
 ["guest review",draft(lesson,"review",false,[p[0]],miss),lesson,false],
 ["guest retry",draft(lesson,"retry",false,[r[0]],miss),lesson,false],
 ["guest retry summary",draft(lesson,"summary",false,[r[0]],prevRetry,[],0,true),lesson,false],
 ["remote summary",draft(lesson,"summary",true,c,miss,[r[0]],c.length-1,true),lesson,true],
 ["remote review",draft(lesson,"review",true,[p[0]],miss,[r[0]]),lesson,true],
 ["remote retry",draft(lesson,"retry",true,[r[0]],miss,[r[0]]),lesson,true],
 ["remote retry summary",draft(lesson,"summary",true,[r[0]],prevRetry,[c[0]],0,true),lesson,true],
 ["remote numeric summary",draft(numeric,"summary",true,numeric.check,[numeric.check[0]],[numeric.retry[0]],numeric.check.length-1,true),numeric,true]
];
for(const [name,d,l,remote]of validDrafts)check("restore "+name,()=>{
 const got=load(d,l,remote);assert(got,name);assert.deepEqual(got.answers,d.answers);assert.equal(got.index,d.index);
 if(remote&&["check","retry","summary"].includes(d.phase)){assert(got.questions.every(q=>q.answer===""&&q.feedback===""));assert(got.questions.filter(q=>q.inputKind==="number").every(q=>q.options.length===0));}
});
const base=draft(lesson,"check",true,c,[],[],1);
const summary=draft(lesson,"summary",true,c,miss,[r[0]],c.length-1,true);
const bad:[string,Draft,boolean][]=[
 ["bad UUID",{...base,attemptId:"------------------------------------"},true],
 ["ungrouped UUID",{...base,attemptId:"111111111111411181111111111111111111"},true],
 ["excess round",{...base,round:101},true],
 ["fraction round",{...base,round:0.5},true],
 ["negative cycle",{...base,cycle:-1},true],
 ["negative retry",{...base,retryRound:-1},true],
 ["bad first total",{...base,firstTotal:100},true],
 ["unexpected first score",{...base,first:1},true],
 ["skipped answer",{...base,answers:{}},true],
 ["future answer",{...base,answers:{...base.answers,[c[3].id]:c[3].answer}},true],
 ["submitted without choice",{...base,submitted:true},true],
 ["missing recorded answer",{...base,submitted:true,choice:c[1].answer},true],
 ["different recorded answer",{...base,submitted:true,choice:c[1].answer,answers:{...base.answers,[c[1].id]:c[1].options.find(x=>x!==c[1].answer)!}},true],
 ["empty missed",{...summary,missed:[]},true],
 ["empty next retry",{...summary,nextRemote:[]},true],
 ["wrong retry skill",{...summary,nextRemote:[hide(r[1])]},true],
 ["duplicate question",{...base,questions:[c[0],c[0],...c.slice(2)]},true],
 ["wrong bank",{...base,questions:p},true],
 ["wrong skill",{...base,questions:[{...c[0],skill:"made-up"},...c.slice(1)]},true],
 ["wrong ID",{...base,questions:[{...c[0],id:"unknown"},...c.slice(1)]},true]
];
for(const [name,d,remote]of bad)check("reject "+name,()=>assert.equal(load(d,lesson,remote),null));
check("canonically restore altered feedback",()=>{const d=draft(lesson,"practice",false,p);const result=load({...d,questions:[{...p[0],feedback:"tampered"},...p.slice(1)]});assert.equal(result?.questions[0].feedback,p[0].feedback)});
check("broken JSON",()=>{raw="{bad";assert.equal(readDraft("test",lesson,false),null)});
check("storage permission error",()=>{denied=true;assert.equal(readDraft("test",lesson,false),null);denied=false});
check("engine rejects extra record keys",()=>{assert(!assess(c,{...Object.fromEntries(c.map(q=>[q.id,q.answer])),unknown:"x"}).complete)});
for(const [key,phrase]of [
 ["history:baroque","Klavesīns"],["history:romantic","Hektora Berlioza Fantastiskā simfonija"],
 ["history:high-modern","Mikrokosmoss"],["history:high-latvia","Atlantīda (1941)"],
 ["history:latvia","Lauztās priedes"],["history:modern","Stīvs Reihs un Filips Glāss"],
 ["theory:advanced-summary","DD7 (V7/V)"],["form:small","A–B–A (vai A–B–A′)"],
 ["instrumentation:transposition","B♭ soprāna klarnete"],["harmony:period-analysis","Pilnā 4/4 taktī"],
 ["harmony:modulation","Sol mažora trijskanis noslēdz frāzi"],["theory:modes","Tā pati skaņu kopa"]
] as const)check("corrected wording "+key,()=>assert(JSON.stringify(lessons[key]).includes(phrase)));
console.log("Follow-up regression: "+count+" passed (separate from the 500 baseline checks).");
