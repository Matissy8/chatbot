import assert from "node:assert/strict";
import {subjects,moduleKey} from "../lib/learning-path-curriculum";
import {highTheory,highSolfege} from "../lib/learning-path-high-music";
import {highHistory} from "../lib/learning-path-high-history";
import {highHarmony} from "../lib/learning-path-high-harmony";
import {highForm,highInstrumentation} from "../lib/learning-path-high-form-instruments";
import {lessons,bootLesson,type Question} from "../lib/learning-path-lessons";
import {gradeLabel} from "../lib/learning-path-session";
import {assess,correct,targetedQuestions,shuffledOptions,shuffledQuestions,validAnswer} from "../lib/learning-path-engine";
const parts={...highTheory,...highSolfege,...highHistory,...highHarmony,...highForm,...highInstrumentation};
const names:Record<number,string>={0:"Tīrā prīma",1:"Mazā sekunda",2:"Lielā sekunda",3:"Mazā terca",4:"Lielā terca",5:"Tīrā kvarta",7:"Tīrā kvinta",8:"Mazā seksta",9:"Lielā seksta",10:"Mazā septīma",11:"Lielā septīma",12:"Tīrā oktāva",13:"Mazā nona",14:"Lielā nona",15:"Mazā decīma",16:"Lielā decīma"};
const mods=(n:number)=>(n%12+12)%12;
const spell:Record<string,number>={Do:0,Re:2,Mi:4,Fa:5,Sol:7,La:9,Si:11};
function pitch(s:string){const m=s.match(/^(Do|Re|Mi|Fa|Sol|La|Si)(♯|♭)?(\d)$/);assert(m,s);return 12*(Number(m[3])+1)+spell[m[1]]+(m[2]==="♯"?1:m[2]==="♭"?-1:0);}
const validNotes:Record<string,number>={"ceturtdaļnote":4,"astotdaļnote":2,"sešpadsmitdaļnote":1,"ceturtdaļpauze":4,"astotdaļpauze":2,"sešpadsmitdaļpauze":1,"punktēta ceturtdaļnote":6};
const modes:Record<string,string>={"0–2–4–5–7–9–11":"Joniskā","0–2–3–5–7–9–10":"Doriskā","0–1–3–5–7–8–10":"Frīģiskā","0–2–4–6–7–9–11":"Līdiskā","0–2–4–5–7–9–10":"Miksolīdiskā","0–2–3–5–7–8–10":"Eoliskā","0–1–3–5–6–8–10":"Lokriskā"};
const sevenths:Record<string,string>={"0,4,7,11":"Lielais mažora septakords","0,4,7,10":"Mazais mažora septakords","0,3,7,10":"Mazais minora septakords","0,3,7,11":"Lielais minora septakords","0,3,6,10":"Mazais pamazinātais septakords","0,3,6,9":"Pilnīgi pamazinātais septakords","0,4,8,10":"Mazais palielinātais septakords","0,4,8,11":"Lielais palielinātais septakords"};
const interval=(ns:number[])=>names[Math.abs(ns[1]-ns[0])];const eq=(q:Question,v:string)=>assert.equal(q.answer,v,q.prompt+" "+q.id);
let audio=0,number=0,spelling=0,musicTheory=0,total=0;
assert.deepEqual([9,10,11,12].map(gradeLabel),["9. klase (I kurss)","10. klase (II kurss)","11. klase (III kurss)","12. klase (IV kurss)"]);
assert.equal(gradeLabel(0),"Sagatavošanas klase");assert.equal(gradeLabel(8),"8. klase");assert.equal(subjects.find(s=>s.id==="theory")?.title,"Mūzikas teorija");
const ids=subjects.flatMap(s=>s.modules.filter(m=>typeof m.grade==="number"&&m.grade>=9).map(m=>moduleKey(s.id,m.id)));assert.deepEqual(ids.sort(),Object.keys(parts).sort());
for(const s of subjects){assert.deepEqual([...new Set(s.modules.filter(m=>typeof m.grade==="number"&&m.grade>=9).map(m=>m.grade))],[9,10,11,12]);for(const m of s.modules)assert(bootLesson(s.id,m.id));}
for(const [key,l] of Object.entries(parts)){
 assert.equal(lessons[key],l);assert(l.theory.length>=1&&l.theory.every(t=>t.length>=30));assert(l.check.length>=5&&l.check.length<20);
 const all=[...l.practice,...l.check,...l.retry];assert.equal(all.length,l.check.length*3);assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 for(const q of all){total++; assert(q.prompt.length>10&&q.feedback.length>=10,q.prompt);
 assert(q.options.length>=2&&q.options.length<=7,q.prompt);assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(o=>o===q.answer).length,1);assert(validAnswer(q,q.answer));
 assert.deepEqual([...q.options].sort(),shuffledOptions(q,"qa:"+key).sort());assert(correct(q,q.answer));assert(!validAnswer(q,""));
 if(q.audio){audio++;const a=q.audio,ns=a.map(t=>t.midi);assert(a.length>=2&&a.length<=20);assert(a.every(t=>Number.isFinite(t.at)&&Number.isFinite(t.duration)&&t.at>=0&&t.duration>=.05&&t.midi>=45&&t.midi<=98));assert(a.every((t,i)=>i===0||t.at>=a[i-1].at));
 if(q.prompt.includes("Nosaki trīs intervālu secību")){assert.equal(ns.length,6);eq(q,[0,2,4].map(i=>interval(ns.slice(i,i+2))).join(" → "));}
 else if(q.prompt.includes("atskaņoto intervālu")){assert.equal(ns.length,2);eq(q,interval(ns));}
 else if(q.prompt.includes("pēdējās skaņas pakāpe")){const d=ns[ns.length-1]-ns[0],scale=ns.slice(0,7).map(x=>x-ns[0]);eq(q,String(scale.indexOf(d)+1));}
 else if(q.prompt.includes("septakorda veidu pamatskaņas")){assert.equal(ns.length,4);eq(q,sevenths[ns.map(x=>x-ns[0]).join(",")]);}
 else if(q.prompt.includes("triju akordu funkciju secību")){assert.equal(ns.length,12);const root=ns[0];assert.deepEqual(ns.slice(0,3).map(x=>x-root),[0,4,7]);const mapping:Record<number,string>={0:"T",5:"S",7:"D"};eq(q,[3,6,9].map(i=>mapping[mods(ns[i]-root)]).join("–"));}
 else assert.fail("Unverified audio "+key+" "+q.prompt);
 }
 if(q.inputKind==="number"){number++;const p=q.prompt;assert(Number.isFinite(Number(q.answer)));if(q.rhythm){const sum=q.rhythm.reduce((s,n)=>s+validNotes[n],0);assert(Number.isFinite(sum));eq(q,String(p.includes("trūkst")?16-sum:sum));}
 else if(p.includes("aptver intervāls")){const name=p.match(/intervāls: (.+)\?/);assert(name);eq(q,Object.entries(names).find(([,v])=>v===name[1])![0]);}
 else if(p.includes("ritma ilgums (")){const m=p.match(/\(([^)]+) ceturtdaļnotis\)/);assert(m);const vals:Record<string,number>={"½":.5,"¼":.25,"⅓":1/3,"⅔":2/3};const sum=m[1].split(" + ").reduce((s,n)=>s+(vals[n]??Number(n)),0);eq(q,String(sum*4));}else assert.fail(p);}
 if(q.prompt.includes("pustoņiem no pamatskaņas")){const m=q.prompt.match(/: (\d+(?:–\d+){3})\./);assert(m);eq(q,sevenths[m[1].replaceAll("–",",")]);musicTheory++;}
 if(q.prompt.includes("skaņkārtu pēc intervālu secības")){const m=q.prompt.match(/: (.+) pustoņi/);assert(m);eq(q,modes[m[1]]);musicTheory++;}
 if(key==="instrumentation:transposition"){const m=q.prompt.match(/(?:rakstīts|rakstīto|Koncertskaņa) (\p{L}+[♭♯]?\d)/u);assert(m,q.prompt);const from=pitch(m[1]),to=pitch(q.answer),p=q.prompt;const offset=p.includes("B♭")?-2:p.includes(" F ")||p.startsWith("F ")?-7:p.includes("E♭")?-9:p.includes("Pikolo")?12:p.includes("Kontrabass")?-12:0;assert.notEqual(offset,0);assert.equal(to-from,p.startsWith("Koncertskaņa")?-offset:offset,p);spelling++;}
 if(key==="harmony:satb"&&q.skill==="spacing"){const m=q.prompt.match(/(Do|Re|Mi|Fa|Sol|La|Si)[♭♯]?\d/gu)!;assert.equal(m.length,2);eq(q,names[Math.abs(pitch(m[0])-pitch(m[1]))]);spelling++;}
 }
 for(const q of l.check){const r=l.retry.find(x=>x.skill===q.skill)!;const p=l.practice.find(x=>x.skill===q.skill)!;assert(r&&p);
 assert.notEqual(JSON.stringify([q.prompt,q.audio,q.rhythm,q.options.slice().sort()]),JSON.stringify([r.prompt,r.audio,r.rhythm,r.options.slice().sort()]));assert.notEqual(JSON.stringify([q.prompt,q.audio,q.rhythm,q.options.slice().sort()]),JSON.stringify([p.prompt,p.audio,p.rhythm,p.options.slice().sort()]));
 const exact=Object.fromEntries(l.check.map(x=>[x.id,x.answer]));const wrong=q.options.find(x=>x!==q.answer)!;
 const result=assess(l.check,{...exact,[q.id]:wrong});assert(result.complete&&result.missed.length===1&&result.score===l.check.length-1);
 assert.equal(targetedQuestions(l,result.missed,"retry")[0].skill,q.skill);
 assert.equal(assess(l.check,{}).complete,false);assert.equal(assess(l.check,exact).score,l.check.length);
 assert.deepEqual(shuffledQuestions(l.check,123).map(q=>q.id).sort(),l.check.map(q=>q.id).sort());
 }
}
console.log("High-school: "+Object.keys(parts).length+" lessons, "+total+" variants, "+audio+" audio, "+number+" numeric, "+musicTheory+" mode/chord structure and "+spelling+" written-pitch answers independently checked.");
