import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { lessons, type Question } from "../lib/learning-path-lessons";
import { validateRemoteStart, validateRemoteResult } from "../lib/learning-path-session";

const attemptId="2d30c46c-42b4-4cc7-a8c0-449ab1a12248";
function publicQ(q:Question,missed=false){
  const {answer: _answer,feedback,options,...rest}=q;
  void _answer;
  return {...rest,options:q.inputKind==="number"?[]:[...options].reverse(),...(missed?{feedback}:{})};
}
let valid=0,rejected=0;
for(const [key,lesson] of Object.entries(lessons)){
  const shuffled=lesson.check.slice().reverse().map(q=>publicQ(q));
  const start={attemptId,round:0,questions:shuffled};
  const parsed=validateRemoteStart(start,lesson);
  assert.deepEqual(parsed.questions.map(q=>q.id),shuffled.map(q=>q.id),key);
  assert(parsed.questions.every(q=>q.answer===""&&q.feedback===""),key+" masked");
  valid++;
  const current=parsed.questions;
  const miss=lesson.check.find(q=>q.id===current[0].id)!;
  const next=lesson.retry.filter(q=>q.skill===miss.skill);
  assert.equal(next.length,1,key);
  const result={attemptId,round:1,passed:false,firstScore:current.length-1,firstTotal:current.length,score:current.length-1,total:current.length,missed:[publicQ(miss,true)],questions:next.map(q=>publicQ(q))};
  const parsedResult=validateRemoteResult(result,lesson,current,attemptId,0,null);
  assert.equal(parsedResult.missed[0].feedback,miss.feedback);
  assert(parsedResult.questions.every(q=>q.answer===""&&q.feedback===""));
  valid++;
  const failedRetry={attemptId,round:2,passed:false,firstScore:result.firstScore,firstTotal:current.length,score:0,total:1,missed:[publicQ(next[0],true)],questions:[publicQ(miss)]};
  const parsedRetry=validateRemoteResult(failedRetry,lesson,parsedResult.questions,attemptId,1,result.firstScore);
  assert.equal(parsedRetry.questions[0].id,miss.id);
  valid++;
  const done={attemptId,round:3,passed:true,firstScore:result.firstScore,firstTotal:current.length,score:1,total:1,missed:[],questions:[]};
  const parsedDone=validateRemoteResult(done,lesson,parsedRetry.questions,attemptId,2,result.firstScore);
  assert(parsedDone.passed&&parsedDone.firstScore===result.firstScore&&parsedDone.questions.length===0,key);
  valid++;
  const invalidStarts=[
    {...start,attemptId:"not-a-uuid"},{...start,round:1},{...start,questions:[]},{...start,questions:[...shuffled,shuffled[0]]},
    {...start,questions:[{...shuffled[0],answer:"leak"},...shuffled.slice(1)]},
    {...start,questions:[{...shuffled[0],prompt:"Wrong prompt"},...shuffled.slice(1)]},
    {...start,questions:[{...shuffled[0],options:["fake"]},...shuffled.slice(1)]},
  ];
  for(const bad of invalidStarts){assert.throws(()=>validateRemoteStart(bad,lesson),key+" bad start");rejected++;}
  const invalidResults=[{...result,attemptId:"wrong"},{...result,round:2},{...result,score:0,passed:true},{...result,firstScore:current.length},{...result,missed:[]},{...result,questions:[]},{...result,missed:[{...result.missed[0],feedback:"bad"}]},{...result,questions:[{...result.questions[0],answer:"leak"}]}];
  for(const bad of invalidResults){assert.throws(()=>validateRemoteResult(bad,lesson,current,attemptId,0,null),key+" bad result");rejected++;}
  assert.throws(()=>validateRemoteResult({...done,firstScore:result.firstScore-1},lesson,parsedRetry.questions,attemptId,2,result.firstScore),key+" first score cannot change");rejected++;
}
const sorted=Object.entries(lessons).sort(([a],[b])=>a.localeCompare(b));
const digest=createHash("sha256").update(JSON.stringify(sorted.map(([k,l])=>[k,l.practice,l.check,l.retry]))).digest("hex");
assert.equal(digest,"fe7c6981bdc68126754b3cb40376df50fead6d487397a6357c29f48a0dbe6174","assessment/practice/retry banks must remain unchanged from 205ca20");
console.log({lessons:sorted.length,validResponses:valid,rejectedMalformed:rejected,bankDigest:digest});
