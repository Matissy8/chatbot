import assert from "node:assert/strict";
import {subjects,moduleKey} from "../lib/learning-path-curriculum";
import {middleTheory,middleSolfege} from "../lib/learning-path-middle";
import {middleHistory} from "../lib/learning-path-middle-history";
import {lessons, type Question} from "../lib/learning-path-lessons";
import {assess, targetedQuestions, shuffledOptions, shuffledQuestions,validAnswer} from "../lib/learning-path-engine";
const parts={...middleTheory,...middleSolfege,...middleHistory};
const names:Record<number,string>={0:"Tīrā prīma",1:"Mazā sekunda",2:"Lielā sekunda",3:"Mazā terca",4:"Lielā terca",5:"Tīrā kvarta",7:"Tīrā kvinta",8:"Mazā seksta",9:"Lielā seksta",10:"Mazā septīma",11:"Lielā septīma",12:"Tīrā oktāva"};
const interval=(ns:number[])=>names[Math.abs(ns[1]-ns[0])];
const vals:Record<string,number>={"1":1,"½":.5,"¼":.25,"1½":1.5,"2":2,"⅓":1/3};
const approx=(a:number,b:number)=>Math.abs(a-b)<1e-6;
const mod=(n:number)=>(n%12+12)%12;
function rootFor(ns:number[],shape:number[]){return ns.find(r=>shape.every(d=>ns.some(n=>mod(n-r)===d)));}
let audio=0,numeric=0,questions=0;
const by=(q:Question,actual:string)=>assert.equal(q.answer,actual,q.id+" "+q.prompt);
const keys=new Set(Object.keys(parts));
assert.equal(keys.size,24);
const plans=subjects.flatMap(s=>s.modules.filter(m=>typeof m.grade==="number"&&m.grade>=5&&m.grade<=8).map(m=>moduleKey(s.id,m.id)));
assert.deepEqual([...keys].sort(),plans.sort());
for(const [key,l] of Object.entries(parts)) {
 assert.equal(lessons[key],l);assert(l.theory.length>0&&l.theory.every(t=>t.length>=30));
 assert(l.check.length>=5&&l.check.length<=12);
 const all=[...l.practice,...l.check,...l.retry];assert.equal(new Set(all.map(q=>q.id)).size,all.length);
 for(const q of all){questions++;assert(q.prompt.length>10&&q.feedback.length>=10);
 assert(q.options.length>=2&&q.options.length<=7);assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(o=>o===q.answer).length,1);assert(validAnswer(q,q.answer));
 assert.deepEqual([...q.options].sort(),shuffledOptions(q,"qa:"+key).sort());
 if(q.audio){audio++;const a=q.audio,ns=a.map(t=>t.midi);assert(a.length>=2&&a.length<=10);assert(a.every(t=>Number.isFinite(t.at)&&Number.isFinite(t.duration)&&t.at>=0&&t.duration>=.05&&t.midi>=48&&t.midi<=90));
 if(q.prompt.includes("ilgumi (ceturtdaļnotīs)")){const actual=q.answer.split(" + ").map(v=>vals[v]);assert.equal(a.length,actual.length);assert(actual.every((n,i)=>approx(n*.6*.85,a[i].duration)));for(let i=1;i<a.length;i++)assert(approx(a[i].at-a[i-1].at,actual[i-1]*.6));for(const op of q.options){assert(approx(op.split(" + ").map(v=>vals[v]).reduce((x,y)=>x+y,0),actual.reduce((x,y)=>x+y,0)));}}
 else if(q.prompt.includes("secībā skanēja divi intervāli")){assert.equal(ns.length,4);by(q,interval(ns.slice(0,2))+" → "+interval(ns.slice(2)));}
 else if(q.prompt.includes("pakāpju secību")){const ds:Record<number,string>={0:"I",2:"II",4:"III",5:"IV"};by(q,ns.map(n=>ds[n-ns[0]]).join("–"));}
 else if(q.prompt.includes("paplašinās vai sašaurinās")){assert.equal(ns.length,4);by(q,ns[3]-ns[2]>ns[1]-ns[0]?"Paplašinās":"Sašaurinās");}
 else if(q.prompt.includes("Cik pustoņu dzirdi")){by(q,String(Math.abs(ns[1]-ns[0])));}
 else if(q.prompt.includes("atskaņoto intervālu")){by(q,interval(ns));}
 else if(q.prompt.includes("trijskaņa veidu")){const shapes:[string,number[]][]=[["Mažora trijskanis",[0,4,7]],["Minora trijskanis",[0,3,7]],["Pamazināts trijskanis",[0,3,6]],["Palielināts trijskanis",[0,4,8]]];const found=shapes.filter(([,s])=>rootFor(ns,s)!==undefined);assert.equal(found.length,1);by(q,found[0][0]);}
 else if(q.prompt.includes("trijskaņa pamatveidu vai apvērsumu")){const root=rootFor(ns,[0,4,7]);assert(root!==undefined);const rel=mod(Math.min(...ns)-root);by(q,({0:"53",4:"63",7:"64"}as Record<number,string>)[rel]);}
 else if(q.prompt.includes("dominantes tipa septakorda pamatveidu vai apvērsumu")){const root=rootFor(ns,[0,4,7,10]);assert(root!==undefined);by(q,({0:"D7",4:"D65",7:"D43",10:"D2"}as Record<number,string>)[mod(Math.min(...ns)-root)]);}
 else if(q.prompt.includes("septakorda tips")){by(q,rootFor(ns,[0,4,7,10])!==undefined?"Dominantes tipa":"Pilnīgi pamazināts");}
 else assert.fail("Unverified audio "+key+" "+q.prompt);
 }
 if(q.inputKind==="number"){numeric++;const p=q.prompt;assert(Number.isFinite(Number(q.answer)));if(p.includes("diēzu")||p.includes("bemolu")){const map:Record<string,number>={"Do":0,"Sol":1,"Re":2,"La":3,"Mi":4,"Si":5,"Fa♯":6,"Do♯":7,"Fa":1,"Si♭":2,"Mi♭":3,"La♭":4,"Re♭":5,"Sol♭":6,"Do♭":7};const name=p.match(/ ir (.+) mažora/);assert(name);by(q,String(map[name[1]]));}
 else if(p.includes("sešpadsmitdaļnotis")){const n=p.match(/ietilpst (\d+|vienā)/);assert(n);by(q,String((n[1]==="vienā"?1:Number(n[1]))*4));}
 else if(p.includes("aptver intervāls")){const name=p.match(/intervāls: (.+)\?/);assert(name);by(q,Object.entries(names).find(([,v])=>v===name[1])![0]);}
 else assert.fail("Unknown numeric prompt "+p);}
 }
 for(const q of l.check){const r=l.retry.find(x=>x.skill===q.skill)!;const p=l.practice.find(x=>x.skill===q.skill)!;assert(r&&p);
 assert.notEqual(JSON.stringify([q.prompt,q.audio]),JSON.stringify([r.prompt,r.audio]));assert.notEqual(JSON.stringify([q.prompt,q.audio]),JSON.stringify([p.prompt,p.audio]));
 const exact=Object.fromEntries(l.check.map(x=>[x.id,x.answer]));const wrong=q.options.find(x=>x!==q.answer)!;
 const result=assess(l.check,{...exact,[q.id]:wrong});assert(result.complete&&result.missed.length===1&&result.score===l.check.length-1);
 assert.equal(targetedQuestions(l,result.missed,"retry")[0].skill,q.skill);
 assert.equal(assess(l.check,{}).complete,false);assert.equal(assess(l.check,exact).score,l.check.length);
 assert.equal(shuffledQuestions(l.check,123).length,l.check.length);
 }
}
console.log("Middle phase: "+keys.size+" independent lessons / "+questions+" variants; "+audio+" audio and "+numeric+" numeric answers recalculated; each skill wrong/correct/retry tested.");
