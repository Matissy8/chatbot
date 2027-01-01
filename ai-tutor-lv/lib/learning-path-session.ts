import { fetchJson } from "@/lib/fetch-json";
import type { Module } from "@/lib/learning-path-curriculum";
import type { Lesson, Question } from "@/lib/learning-path-lessons";
import { validAnswer } from "@/lib/learning-path-engine";
import { learningPathBankVersion } from "@/lib/learning-path-feature";

export type PublicQuestion = Omit<Question,"answer"|"feedback">;
export type RemoteStart = { attemptId:string; round:number; questions:PublicQuestion[] };
export type RemoteResult = RemoteStart & {passed:boolean; firstScore:number; firstTotal:number; score:number; total:number; missed:Array<Omit<Question,"answer">>};
export const asQuestion=(q:PublicQuestion & {feedback?:string}):Question=>({...q,answer:"",feedback:q.feedback??""});
export const remotePost=<T,>(body:Record<string,unknown>)=>fetchJson<T>("/api/learning/path-v2",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
export const gradeLabel = (grade: Module["grade"]) => grade === 0 ? "Sagatavošanas klase" : grade === "Ievads" ? "Ievads" : grade + ". klase" + (grade >= 9 && grade <= 12 ? " (" + ["I","II","III","IV"][grade-9] + " kurss)" : "");

export type Phase = "theory"|"practice"|"check"|"summary"|"review"|"retry"|"done";
export type Draft = {phase:Exclude<Phase,"theory"|"done">;questions:Question[];index:number;answers:Record<string,string>;missed:Question[];first:number|null;firstTotal:number;attemptId:string;round:number;nextRemote:Question[];cycle:number;choice:string;submitted:boolean;retryRound:number};
export function readDraft(key:string,lesson:Lesson,remote:boolean):Draft|null{
  try {
    if(typeof window==="undefined")return null;
    const value=JSON.parse(sessionStorage.getItem(key)??"null") as Draft|null;
    if(!value||!["practice","check","review","retry","summary"].includes(value.phase)||!Array.isArray(value.questions)||!value.questions.length||!Array.isArray(value.missed)||!Array.isArray(value.nextRemote)||!Number.isInteger(value.index)||value.index<0||value.index>=value.questions.length||!value.answers||typeof value.answers!=="object"||Array.isArray(value.answers))return null;
    const all=[...lesson.practice,...lesson.check,...lesson.retry];
    const valid=(qs:Question[])=>qs.every(q=>q&&all.some(real=>real.id===q.id&&real.skill===q.skill));
    if(!valid(value.questions)||!valid(value.missed)||!valid(value.nextRemote))return null;
    if(remote&&["check","retry","review","summary"].includes(value.phase)&&(!/^[0-9a-f-]{36}$/i.test(value.attemptId)||!Number.isInteger(value.round)||value.round<0))return null;
    const clean=(q:Question)=>all.find(real=>real.id===q.id&&real.skill===q.skill)!;
    value.questions=value.questions.map(q=>remote&&["check","retry","summary"].includes(value.phase)?asQuestion(clean(q)):clean(q));
    value.missed=value.missed.map(clean);
    value.nextRemote=value.nextRemote.map(q=>asQuestion(clean(q)));
    if(value.choice&&!validAnswer(value.questions[value.index],value.choice)){value.choice="";value.submitted=false;}
    for(const [id,answer] of Object.entries(value.answers))if(!value.questions.some(q=>q.id===id&&validAnswer(q,answer)))return null;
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
