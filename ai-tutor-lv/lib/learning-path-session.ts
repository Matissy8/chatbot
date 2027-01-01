import { fetchJson } from "@/lib/fetch-json";
import type { Module } from "@/lib/learning-path-curriculum";
import type { Lesson, Question } from "@/lib/learning-path-lessons";
import { validAnswer } from "@/lib/learning-path-engine";
import { learningPathBankVersion } from "@/lib/learning-path-feature";

export type PublicQuestion = Omit<Question,"answer"|"feedback">;
export type RemoteStart = { attemptId:string; round:number; questions:PublicQuestion[] };
export type RemoteResult = RemoteStart & {passed:boolean; firstScore:number; firstTotal:number; score:number; total:number; missed:Array<Omit<Question,"answer">>};
export const asQuestion=(q:PublicQuestion & {feedback?:string}):Question=>({...q,answer:"",feedback:q.feedback??"",options:q.inputKind==="number"?[]:q.options});
export const remotePost=<T,>(body:Record<string,unknown>)=>fetchJson<T>("/api/learning/path-v2",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
export const gradeLabel = (grade: Module["grade"]) => grade === 0 ? "Sagatavošanas klase" : grade === "Ievads" ? "Ievads" : grade + ". klase" + (grade >= 9 && grade <= 12 ? " (" + ["I","II","III","IV"][grade-9] + " kurss)" : "");

export type Phase = "theory"|"practice"|"check"|"summary"|"review"|"retry"|"done";
export type Draft = {phase:Exclude<Phase,"theory"|"done">;questions:Question[];index:number;answers:Record<string,string>;missed:Question[];first:number|null;firstTotal:number;attemptId:string;round:number;nextRemote:Question[];cycle:number;choice:string;submitted:boolean;retryRound:number};
export function readDraft(key:string,lesson:Lesson,remote:boolean):Draft|null{
  try {
    if(typeof window==="undefined")return null;
    const value=JSON.parse(sessionStorage.getItem(key)??"null") as Draft|null;
    if(!value||!["practice","check","review","retry","summary"].includes(value.phase)||
      !Array.isArray(value.questions)||!value.questions.length||!Array.isArray(value.missed)||!Array.isArray(value.nextRemote)||
      !Number.isInteger(value.index)||value.index<0||value.index>=value.questions.length||
      !value.answers||typeof value.answers!=="object"||Array.isArray(value.answers)||
      typeof value.choice!=="string"||typeof value.attemptId!=="string"||typeof value.submitted!=="boolean"||
      !Number.isSafeInteger(value.cycle)||value.cycle<0||!Number.isSafeInteger(value.retryRound)||value.retryRound<0||
      !Number.isSafeInteger(value.round)||value.round<0||(remote&&value.round>100)||
      value.firstTotal!==lesson.check.length)return null;
    const initial=value.phase==="practice"||value.phase==="check";
    if(initial?value.first!==null:(!Number.isInteger(value.first)||value.first===null||value.first<0||value.first>=value.firstTotal))return null;
    if(remote&&value.phase!=="practice"&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.attemptId))return null;
    if(initial&&(value.missed.length||value.nextRemote.length||value.retryRound!==0||value.round!==0))return null;
    if(!remote&&(value.nextRemote.length||value.round!==0))return null;
    if(value.phase==="practice"&&value.attemptId!=="")return null;
    if(remote&&!initial&&(value.round<1||!value.nextRemote.length))return null;
    const all=[...lesson.practice,...lesson.check,...lesson.retry];
    const canonical=(qs:Question[]):Question[]|null=>{
      const restored:Question[]=[];const ids=new Set<string>();
      for(const q of qs){if(!q||typeof q.id!=="string"||typeof q.skill!=="string"||ids.has(q.id))return null;
        const real=all.find(x=>x.id===q.id&&x.skill===q.skill);if(!real)return null;ids.add(q.id);restored.push(real);}
      return restored;
    };
    const questions=canonical(value.questions),missed=canonical(value.missed),next=canonical(value.nextRemote);
    if(!questions||!missed||!next)return null;
    const isFrom=(qs:Question[],bank:Question[])=>qs.length>0&&qs.every(q=>bank.includes(q));
    const sameSkills=(a:Question[],b:Question[])=>a.length===b.length&&a.every(q=>b.some(x=>x.skill===q.skill));
    const assessment=(qs:Question[])=>isFrom(qs,lesson.check)||isFrom(qs,lesson.retry);
    if(value.phase==="practice"&&(!isFrom(questions,lesson.practice)||questions.length!==lesson.practice.length))return null;
    if(value.phase==="check"&&(!isFrom(questions,lesson.check)||questions.length!==lesson.check.length))return null;
    if(!initial&&(!assessment(missed)||!missed.length))return null;
    if(value.phase==="review"&&(!isFrom(questions,lesson.practice)||!sameSkills(questions,missed)))return null;
    if(value.phase==="retry"&&(!assessment(questions)||!sameSkills(questions,missed)||value.retryRound<1))return null;
    if(value.phase==="summary"&&(!assessment(questions)||!missed.every(q=>questions.includes(q))||value.index!==questions.length-1||!value.submitted))return null;
    if(remote&&!initial&&(!assessment(next)||!sameSkills(next,missed)))return null;
    const expectedCount=value.index+(value.submitted?1:0);
    if(Object.keys(value.answers).length!==expectedCount)return null;
    for(const [i,q]of questions.entries()){
      const has=Object.prototype.hasOwnProperty.call(value.answers,q.id);
      if(has!==(i<expectedCount)||has&&!validAnswer(q,value.answers[q.id]))return null;
    }
    const current=questions[value.index];
    if(value.choice&&!validAnswer(current,value.choice)){if(value.submitted)return null;value.choice="";}
    if(value.submitted){
      const recorded=value.answers[current.id];
      if(!value.choice||!validAnswer(current,value.choice)||(current.inputKind==="number"?value.choice.trim()!==recorded.trim():value.choice!==recorded))return null;
    }
    value.questions=remote&&["check","retry","summary"].includes(value.phase)?questions.map(q=>asQuestion({...q,feedback:""})):questions;
    value.missed=missed;
    value.nextRemote=next.map(q=>asQuestion({...q,feedback:""}));
    return value;
  }catch{return null;}
}

// Old guest storage had no bank versions; retain only unchanged v1 completions.
export function readGuestCompleted(value:unknown, isKnown:(key:string)=>boolean):string[]{
  if(!Array.isArray(value))return [];
  return [...new Set(value.flatMap(item=>{
    if(typeof item==="string")return isKnown(item)&&learningPathBankVersion(item)===1?[item]:[];
    if(!item||typeof item!=="object"||typeof item.key!=="string"||!isKnown(item.key)||item.version!==learningPathBankVersion(item.key))return [];
    return [item.key as string];
  }))];
}
export function serializeGuestCompleted(keys:string[]){return [...new Set(keys)].map(key=>({key,version:learningPathBankVersion(key)}));}
export function lessonDraftVersion(key:string){const version=learningPathBankVersion(key);return version===1?"20270101b":version===2?"20270101c":"bank-"+version;}
