import assert from "node:assert/strict";
import {lessons, type Question} from "../lib/learning-path-lessons";

const pitches = ["Mi","Fa","Sol","La","Si","Do","Re","Mi","Fa"];
const scale=[0,2,4,5,7,9,11];
const noteNames=["Do","Re","Mi","Fa","Sol","La","Si"];
const intervalNames:Record<number,string>={0:"Tīrā prīma",2:"Lielā sekunda",3:"Mazā terca",4:"Lielā terca",5:"Tīrā kvarta",7:"Tīrā kvinta",12:"Tīrā oktāva"};
const quarterValues:Record<string,number>={"vesela note":4,"pusnote":2,"ceturtdaļnote":1,"astotdaļnote":0.5,"punktēta pusnote":3,"punktēta ceturtdaļnote":1.5,"pusnotiska pauze":2,"ceturtdaļpauze":1,"astotdaļpauze":.5};
const approx=(a:number,b:number)=>Math.abs(a-b)<.00001;
const fmt=(n:number)=>String(n).replace(".",",");
function sameArr<T>(a:T[],b:T[]){return a.length===b.length&&a.every((x,i)=>x===b[i]);}
let verified=0;
function check(q:Question, expected:string, key:string){assert.equal(q.answer,expected,key+" "+q.id+" "+q.prompt);verified++;}
for (const [key,lesson] of Object.entries(lessons)) {
 for(const phase of ["practice","check","retry"] as const)for(const q of lesson[phase]){
   const a=q.audio;
   if(key==="history:elements"&&a){if(q.skill==="audio-dynamics")check(q,(a[0].gain??0)>(a[1].gain??0)?"Pirmā":"Otrā",key);else if(q.skill==="audio-tempo")check(q,a[1].at-a[0].at<a[4].at-a[3].at?"Pirmajā":"Otrajā",key);else if(q.skill==="audio-timbre")check(q,a[0].wave===a[1].wave?"Jā":"Nē",key);continue;}
   if(q.staffStep!==undefined){check(q,pitches[q.staffStep],key);continue;}
   if(key==="solfedzo:pitch"&&a){const d=a[1].midi-a[0].midi;check(q,d>0?"Augstāka":d<0?"Zemāka":"Tāda pati",key);continue;}
   if(key==="solfedzo:pulse"&&a){
     if(q.skill.startsWith("count"))check(q,String(a.length),key);
     else if(q.skill==="tempo")check(q,a[1].at-a[0].at<a[5].at-a[4].at?"Pirmais":"Otrais",key);
     else {const regular=a.slice(1).every((tone,i)=>approx(tone.at-a[i].at,a[1].at-a[0].at));check(q,regular?"Jā":"Nē",key);}continue;
   }
   if(key==="solfedzo:note-repeat"&&a){
     const first=a.slice(0,3),second=a.slice(3);assert.equal(second.length,3);
     const equal=q.skill.startsWith("melody")?sameArr(first.map(x=>x.midi),second.map(x=>x.midi)):first.every((x,i)=>approx(x.at-first[0].at,second[i].at-second[0].at));check(q,equal?"Jā":"Nē",key);continue;
   }
   if(key==="solfedzo:simple-meter"&&a){const accents=a.map((t,i)=>t.midi===Math.max(...a.map(t=>t.midi))?i:-1).filter(i=>i>=0);assert(accents.length>=2);check(q,String(accents[1]-accents[0]),key);continue;}
   if(key==="solfedzo:step-leap"&&a){const d=a[1].midi-a[0].midi;const direction=d>0?" uz augšu":" uz leju";check(q,d===0?"Tā pati skaņa":(Math.abs(d)<=2?"Solis":"Lēciens")+direction,key);continue;}
   if(key==="solfedzo:scale"&&a){assert.equal(a.length,9);check(q,String(scale.indexOf(a[8].midi-a[0].midi)+1),key);continue;}
   if(key==="solfedzo:rhythm-notes"&&a){const expected=q.answer.split(" + ").map(word=>word.includes("punktēta")?1.5:word.includes("astotdaļnote")?.5:word.includes("pusnote")?2:1);assert.equal(expected.length,a.length);const actual=a.map(t=>Math.round(t.duration/(.54*.86)*2)/2);assert.deepEqual(actual,expected,key+" "+q.id);for(let i=1;i<a.length;i++)assert(approx(a[i].at-a[i-1].at,expected[i-1]*.54));for(const opt of q.options){const val=opt.split(" + ").reduce((sum,w)=>sum+(w.includes("punktēta")?1.5:w.includes("astotdaļnote")?.5:w.includes("pusnote")?2:1),0);assert.equal(val,expected.reduce((x,y)=>x+y,0),"Distractors must have same total duration");}verified++;continue;}
   if(key==="solfedzo:interval-begin"&&a){check(q,intervalNames[Math.abs(a[1].midi-a[0].midi)],key);continue;}
   if(key==="solfedzo:keys-degrees"&&a){const root=a[0].midi;const delta=(a[a.length-1].midi-root+120)%12;check(q,[0,4,7].includes(delta)?"Noturīga":"Nenoturīga",key);continue;}
   if(key==="solfedzo:triad"&&a){const pcs=[...new Set(a.map(t=>t.midi%12))];const is=(third:number)=>pcs.some(root=>pcs.includes((root+third)%12)&&pcs.includes((root+7)%12));assert.notEqual(is(3),is(4));check(q,is(3)?"Minora":"Mažora",key);continue;}
   if(key==="theory:duration"){assert(q.rhythm);const total=q.rhythm.reduce((sum,n)=>sum+quarterValues[n],0);assert(Number.isFinite(total));check(q,fmt(total*(q.prompt.includes("astotdaļnotīs")?2:1)),key);continue;}
   if(key==="theory:meter"&&q.prompt.includes("vēl trūkst")){assert(q.rhythm&&q.meter);const total=q.rhythm.reduce((sum,n)=>sum+quarterValues[n],0);check(q,fmt((Number(q.meter.split("/")[0])-total)*2),key);continue;}
   if(key==="theory:notes"&&q.prompt.startsWith("Kura pamatskaņa")){const name=q.prompt.match(/pēc (\S+)\?/);assert(name);const i=noteNames.indexOf(name[1]);assert(i>=0);check(q,noteNames[(i+(q.prompt.includes("augšup")?1:-1)+7)%7],key);continue;}
 }
 // Check that retry and assessment do not use identical stimuli for the same skill.
 for(const q of lesson.check){const other=lesson.retry.find(r=>r.skill===q.skill)!;assert(other);assert.notEqual(JSON.stringify([q.prompt,q.audio,q.staffStep,q.rhythm]),JSON.stringify([other.prompt,other.audio,other.staffStep,other.rhythm]),key+" reused assessment stimulus "+q.skill);}
}
assert(verified>150,"Expected substantial independent checking");
console.log("Independently recalculated "+verified+" audio, notation and numerical answers; checked distinct assessment/retry stimuli for every lesson.");
