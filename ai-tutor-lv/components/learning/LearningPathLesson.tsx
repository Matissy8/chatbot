"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Module } from "@/lib/learning-path-curriculum";
import type { Lesson, Question } from "@/lib/learning-path-lessons";
import { assess, correct, validAnswer, shuffledQuestions, targetedQuestions } from "@/lib/learning-path-engine";
import { readDraft, gradeLabel, validateRemoteStart, validateRemoteResult, remotePost, type Draft, type Phase } from "@/lib/learning-path-session";
import { tapPatternsForLesson } from "@/lib/learning-path-rhythm";
import { LearningPathTapPractice } from "./LearningPathTapPractice";
import { QuestionView } from "./LearningPathQuestion";
import { TheoryReading } from "./TheoryReading";

export function LessonPlayer({module,lesson,remote,lessonKey,draftKey,onPassed,onExit,startInPractice=false}:{module:Module;lesson:Lesson;remote:boolean;lessonKey:string;draftKey:string;onPassed:()=>void;onExit:()=>void;startInPractice?:boolean}) {
  const [draft]=useState(()=>readDraft(draftKey,lesson,remote));
  const [preparedPractice]=useState(()=>startInPractice&&!draft?shuffledQuestions(lesson.practice,Math.floor(Math.random()*4294967296)):null);
  const [phase,setPhase] = useState<Phase>(draft?.phase??(preparedPractice?"practice":"theory"));
  const [questions,setQuestions] = useState<Question[]>(draft?.questions??preparedPractice??[]);
  const [index,setIndex] = useState(draft?.index??0);
  const [answers,setAnswers] = useState<Record<string,string>>(draft?.answers??{});
  const [missed,setMissed] = useState<Question[]>(draft?.missed??[]);
  const [first,setFirst] = useState<number|null>(draft?.first??null);
  const [firstTotal,setFirstTotal]=useState(draft?.firstTotal??lesson.check.length);
  const [attemptId,setAttemptId]=useState(draft?.attemptId??"");
  const [round,setRound]=useState(draft?.round??0);
  const [nextRemote,setNextRemote]=useState<Question[]>(draft?.nextRemote??[]);
  const [busy,setBusy]=useState(false);
  const [requestError,setRequestError]=useState("");
  const [retryRound,setRetryRound]=useState(draft?.retryRound??0);
  const [cycle,setCycle] = useState(draft?.cycle??(preparedPractice?1:0));
  const [choice,setChoice] = useState(draft?.choice??"");
  const [submitted,setSubmitted] = useState(draft?.submitted??false);
  const [restartPrompt,setRestartPrompt]=useState(false);
  useEffect(()=>{const main=document.querySelector("main");if(main){main.scrollTo({top:0,behavior:"auto"});const prompt=main.querySelector<HTMLElement>("[data-question-prompt]");(prompt??main.querySelector<HTMLElement>("h1"))?.focus({preventScroll:true});if(prompt){const p=prompt.getBoundingClientRect(),m=main.getBoundingClientRect();if(p.top<m.top||p.bottom>m.bottom)prompt.scrollIntoView({block:"nearest",behavior:"auto"});}}},[phase,index,cycle]);
  useEffect(()=>{if(restartPrompt)document.querySelector<HTMLElement>("[data-cancel-restart]")?.focus({preventScroll:true});},[restartPrompt]);
  useEffect(()=>{try{if(phase==="theory"||phase==="done"){sessionStorage.removeItem(draftKey);return;}const snapshot:Draft={phase,questions,index,answers,missed,first,firstTotal,attemptId,round,nextRemote,cycle,choice,submitted,retryRound};sessionStorage.setItem(draftKey,JSON.stringify(snapshot));}catch{/* Session progress is optional. */}},[draftKey,phase,questions,index,answers,missed,first,firstTotal,attemptId,round,nextRemote,cycle,choice,submitted,retryRound]);
  function restart(){setRestartPrompt(false);setPhase("theory");setQuestions([]);setIndex(0);setAnswers({});setMissed([]);setFirst(null);setFirstTotal(lesson.check.length);setAttemptId("");setRound(0);setNextRemote([]);setChoice("");setSubmitted(false);setRetryRound(0);setRequestError("");}
  const isTraining = phase === "practice" || phase === "review";
  const question = questions[index];
  function start(next:Phase, qs:Question[]) {
    setRestartPrompt(false);setRequestError("");setPhase(next);setQuestions(shuffledQuestions(qs, Math.floor(Math.random()*4294967296)));setIndex(0);setAnswers({});setChoice("");setSubmitted(false);setCycle(n=>n+1);
  }
  async function advance() {
    if (!question || !choice || submitted === false || busy) return;
    setRestartPrompt(false);
    if (index + 1 < questions.length) {
      setIndex(n=>n+1);setChoice("");setSubmitted(false);return;
    }
    const result = assess(questions,{...answers,[question.id]:question.inputKind==="number"?choice.trim():choice});
    if (phase==="practice") {
      if(!remote)return start("check",lesson.check);
      setBusy(true);setRequestError("");
      try{const response=await remotePost<unknown>({action:"start",lessonId:lessonKey});const r=validateRemoteStart(response,lesson);setAttemptId(r.attemptId);setRound(r.round);start("check",r.questions);}catch(cause){setRequestError(cause instanceof Error?cause.message:"Neizdevās sākt pārbaudi.");}finally{setBusy(false);}return;
    }
    if (phase==="review") {const next=remote?nextRemote:(retryRound%2===0?targetedQuestions(lesson,missed,"retry"):lesson.check.filter(q=>missed.some(m=>m.skill===q.skill)));setRetryRound(n=>n+1);return start("retry",next);}
    if(remote){
      setBusy(true);setRequestError("");
      try {const response=await remotePost<unknown>({action:"submit",attemptId,round,answers:{...answers,[question.id]:question.inputKind==="number"?choice.trim():choice}});const r=validateRemoteResult(response,lesson,questions,attemptId,round,first);setRound(r.round);setFirst(r.firstScore);setFirstTotal(r.firstTotal);if(r.passed){setPhase("done");onPassed();}else{setMissed(r.missed);setNextRemote(r.questions);setPhase("summary");}}catch(cause){setRequestError(cause instanceof Error?cause.message:"Neizdevās pārbaudīt atbildes.");}finally{setBusy(false);}return;
    }
    if (!result.complete) return;
    if (phase==="check") setFirst(result.score);
    if (!result.missed.length) {setPhase("done");onPassed();return;}
    setMissed(result.missed);setPhase("summary");
  }
  function submit() {
    if (!choice || submitted || !question || !validAnswer(question,choice)) return;
    setRestartPrompt(false);setAnswers(a=>({...a,[question.id]:question.inputKind==="number"?choice.trim():choice}));setSubmitted(true);
  }
  return <div lang="lv" className="space-y-4" data-testid="learning-path-lesson" data-lesson-key={lessonKey} data-phase={phase}>
    <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm text-muted-foreground">{gradeLabel(module.grade)}</p><h1 tabIndex={-1} className="text-2xl font-bold">{module.title}</h1></div>{phase!=="theory"&&phase!=="done"&&<Button className="min-h-11" variant="ghost" disabled={busy||restartPrompt} onClick={()=>setRestartPrompt(true)}>Sākt vēlreiz</Button>}</header>
    {restartPrompt&&<aside className="space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/5 p-3" data-testid="learning-path-restart-confirm"><p role="alert">Vai sākt no jauna? Šīs tēmas nepabeigtās atbildes un pārbaudes progress tiks zaudēts. Jau pabeigtu tēmu rezultāti paliks.</p><div className="flex flex-wrap gap-2"><Button className="min-h-11" variant="outline" data-cancel-restart onClick={()=>{setRestartPrompt(false);requestAnimationFrame(()=>document.querySelector<HTMLElement>("[data-testid=learning-path-lesson] header button")?.focus({preventScroll:true}));}}>Turpināt iesākto</Button><Button className="min-h-11" variant="destructive" onClick={restart}>Sākt no jauna</Button></div></aside>}
    <div className="flex flex-wrap gap-2 text-xs" role="group" aria-label="Mācību posmi"><span aria-current={phase==="theory"?"step":undefined} className={"rounded-full px-3 py-1 "+(phase==="theory"?"bg-primary text-primary-foreground font-semibold":"bg-muted")}>1. Teorija</span><span aria-current={isTraining?"step":undefined} className={"rounded-full px-3 py-1 "+(isTraining?"bg-primary text-primary-foreground font-semibold":"bg-muted")}>2. Treniņš</span><span aria-current={["check","retry","summary","done"].includes(phase)?"step":undefined} className={"rounded-full px-3 py-1 "+(["check","retry","summary","done"].includes(phase)?"bg-primary text-primary-foreground font-semibold":"bg-muted")}>3. Pārbaude</span></div>
    {phase==="theory"&&<TheoryReading lessonKey={lessonKey} lesson={lesson}/>}
    {(isTraining||phase==="summary"||phase==="done")&&<details key={phase+":"+index+":"+cycle} className="rounded-xl border bg-card px-3 sm:px-4" data-testid="learning-path-theory-reference"><summary className="min-h-11 cursor-pointer py-3 font-medium text-primary dark:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Pārskatīt teoriju</summary><div className="pb-3"><TheoryReading lessonKey={lessonKey} lesson={lesson} reference/></div></details>}
    {phase==="theory"&&tapPatternsForLesson(lessonKey).length>0&&<LearningPathTapPractice patterns={tapPatternsForLesson(lessonKey)}/>}
    {phase==="theory"&&<div className="rounded-xl border bg-card p-4"><p className="mb-3 text-sm text-muted-foreground">Kad esi gatavs, nostiprini zināšanas treniņā ar skaidrojumiem.</p><Button className="min-h-11 h-auto w-full whitespace-normal sm:w-auto" onClick={()=>start("practice",lesson.practice)}>Sākt praktiskos uzdevumus <ArrowRight className="ml-2 h-4 w-4 shrink-0"/></Button></div>}
    {question&&["practice","check","review","retry"].includes(phase)&&
      <Card><CardHeader><CardTitle>{isTraining?(phase==="review"?"Kļūdu atkārtošana":"Treniņš ar skaidrojumiem"):"Patstāvīga zināšanu pārbaude"}</CardTitle><CardDescription>Uzdevums {index+1} no {questions.length}</CardDescription>{!isTraining&&<p className="text-sm text-muted-foreground">Šī ir pašpārbaude: atbildes un skaidrojumi netiek parādīti līdz posma beigām. Vajadzības gadījumā atgriezies teorijā.</p>}<Progress aria-label={"Uzdevumu progress: "+index+" no "+questions.length} value={index/questions.length*100}/></CardHeader><CardContent className="space-y-4">
        <QuestionView key={cycle+":"+question.id} question={question} choice={choice} setChoice={setChoice} disabled={submitted} seed={String(cycle)} />
        {submitted&&isTraining&&<div role="status" className={"rounded-lg p-3 text-sm "+(correct(question,choice)?"bg-emerald-500/10 text-emerald-700 dark:text-emerald-300":"bg-amber-500/10")}><strong>{correct(question,choice)?"Pareizi!":"Vēl jāpatrenējas."}</strong> {!correct(question,choice)&&<span className="block font-medium">Pareizā atbilde: {question.answer}</span>} {question.feedback}</div>}
        {requestError&&<p role="alert" className="text-sm text-destructive">{requestError}</p>}
        {submitted?<Button className="min-h-11" disabled={busy} onClick={()=>void advance()}>{busy?"Pārbauda…":index+1===questions.length?"Pabeigt posmu":"Nākamais uzdevums"}<ArrowRight className="ml-2 h-4 w-4"/></Button>:<Button className="min-h-11" disabled={!validAnswer(question,choice)} onClick={submit}>Apstiprināt atbildi</Button>}
      </CardContent></Card>}
    {phase==="summary"&&<Card><CardHeader><CardTitle>Vēl jānostiprina zināšanas</CardTitle><CardDescription>Pirmajā pārbaudē {first} / {firstTotal}. Nepabeigtās prasmes: {missed.length}.</CardDescription></CardHeader><CardContent className="space-y-3">{missed.map(q=><div key={q.id} className="rounded-lg border border-border p-3"><p className="font-medium">{q.prompt}</p><p className="text-sm text-muted-foreground">{q.feedback}</p></div>)}<Button className="min-h-11 h-auto max-w-full whitespace-normal text-left" onClick={()=>start("review",targetedQuestions(lesson,missed,"practice"))}><RotateCcw className="mr-2 h-4 w-4 shrink-0"/> Atkārtot kļūdas un pārbaudīt vēlreiz</Button><p className="text-xs text-muted-foreground">Atkārtošanas pārbaudē izmanto citus piemērus; ja tie jau izmantoti, tie var atkārtoties. Tēma nav pabeigta, kamēr visas pārbaudītās prasmes nav pareizi izpildītas.</p></CardContent></Card>}
    {phase==="done"&&<Card className="border-emerald-500/40"><CardHeader><CheckCircle2 className="h-10 w-10 text-emerald-500"/><CardTitle>Pārbaude nokārtota!</CardTitle><CardDescription>Pirmais mēģinājums {first} / {lesson.check.length}. Visas šīs tēmas pārbaudītās prasmes izpildītas pareizi.</CardDescription></CardHeader><CardContent className="flex flex-wrap gap-2"><Button className="min-h-11" onClick={onExit}>Atpakaļ pie mācību ceļa</Button><Button className="min-h-11" variant="outline" onClick={restart}>Atkārtot tēmu</Button></CardContent></Card>}
  </div>;
}
