"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, GraduationCap, Headphones, Music2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppSession } from "@/components/providers/app-provider";
import { fetchJson } from "@/lib/fetch-json";
import { subjects, moduleKey, type Module, type Subject } from "@/lib/learning-path-curriculum";
import { isLearningPathAccountEnabled, isLearningPathPreviewEnabled } from "@/lib/learning-path-feature";
import { bootLesson } from "@/lib/learning-path-lessons";
import { readDraft, readGuestCompleted, serializeGuestCompleted, lessonDraftVersion } from "@/lib/learning-path-session";
import { LessonPlayer } from "@/components/learning/LearningPathLesson";
import { TheoryReading } from "@/components/learning/TheoryReading";
import { LearningPathTapPractice } from "@/components/learning/LearningPathTapPractice";
import { tapPatternsForLesson } from "@/lib/learning-path-rhythm";
import LegacyLearningPathPage from "@/components/learning/LegacyLearningPath";
import type { Language } from "@/lib/i18n";
import { learningPathText, learningPathGradeLabel, learningSubjectTitle, learningSubjectDescription, learningModuleTitle, localizeLearningPathError, type LearningPathTextKey } from "@/lib/learning-path-localization";

type Stage = "all"|"beginner"|"middle"|"high";
const stageFor=(grade:Module["grade"]):Exclude<Stage,"all">=>grade==="Ievads"||grade<=4?"beginner":grade<=8?"middle":"high";
const stages: {id:Stage;title:LearningPathTextKey}[]=[{id:"all",title:"allStages"},{id:"beginner",title:"beginnerStage"},{id:"middle",title:"middleStage"},{id:"high",title:"highStage"}];
const iconFor = (subject: Subject) => subject.id === "solfedzo" ? Headphones : subject.id === "history" ? BookOpen : subject.id === "theory" ? Music2 : GraduationCap;

export default function LearningPathPage() {
  const { session, language } = useAppSession();
  const storageKey = "maestro-learning-path-preview-v2:" + (session?.id ?? "guest");
  const accountEnabled=isLearningPathAccountEnabled();
  const previewEnabled=isLearningPathPreviewEnabled();
  if(!accountEnabled&&!previewEnabled)return <LegacyLearningPathPage/>;
  const remote=Boolean(session && !session.isGuest && accountEnabled);
  return <LearningPaths key={storageKey+":"+String(remote)} storageKey={storageKey} remote={remote} language={language} />;
}
function LearningPaths({storageKey,remote,language}: {storageKey:string;remote:boolean;language:Language}) {
  const t=(key:LearningPathTextKey,params?:Record<string,string|number|null>)=>learningPathText(language,key,params);
  const gradeLabel=(grade:Module["grade"])=>learningPathGradeLabel(grade,language);
  const [subjectId,setSubjectId] = useState<string|null>(null);
  const [selected,setSelected] = useState<Module|null>(null);
  const [readOnly,setReadOnly]=useState(false);
  const [startInPractice,setStartInPractice]=useState(false);
  const [stage,setStage]=useState<Stage>("all");
  const [gradeFilter,setGradeFilter] = useState<Module['grade']|'all'>('all');
  const [done,setDone] = useState<string[]>([]);
  const [progressError,setProgressError]=useState("");
  const [progressLoading,setProgressLoading]=useState(remote);
  const [reload,setReload]=useState(0);
  useEffect(()=>{const main=document.querySelector("main");if(main&&!main.querySelector('[data-testid="learning-path-lesson"]')){main.scrollTo({top:0,behavior:"auto"});main.querySelector<HTMLElement>("h1")?.focus({preventScroll:true});}},[subjectId,selected,readOnly]);
  useEffect(() => {
    if(remote){let active=true;void fetchJson<{completed:string[]}>("/api/learning/path-v2").then(result=>{if(active){if(!Array.isArray(result.completed)||result.completed.some(k=>typeof k!=="string"))throw new Error("Nederīgi progresa dati. Mēģini vēlreiz.");setDone([...new Set(result.completed)]);setProgressError("");}}).catch(cause=>{if(active)setProgressError(cause instanceof Error?cause.message:"Neizdevās ielādēt progresu.")}).finally(()=>{if(active)setProgressLoading(false)});return()=>{active=false};}
    let active=true;
    void Promise.resolve().then(()=>{try{const value:unknown=JSON.parse(sessionStorage.getItem(storageKey)??"[]");if(active)setDone(readGuestCompleted(value,key=>subjects.some(s=>s.modules.some(m=>moduleKey(s.id,m.id)===key&&Boolean(bootLesson(s.id,m.id))))));}catch{/* preview works without storage */}});
    return()=>{active=false};
  }, [storageKey,remote,reload]);
  function save(key:string) {
    const next=[...new Set([...done,key])];
    setDone(next);
    if(!remote){try{sessionStorage.setItem(storageKey,JSON.stringify(serializeGuestCompleted(next)));}catch{/* optional */}}
  }
  const accountProgressBlocked=remote&&(progressLoading||Boolean(progressError));
  const accountNotice=accountProgressBlocked?<aside className="rounded-xl border bg-muted/40 p-3 space-y-2" role="status"><p>{progressError?localizeLearningPathError(language,progressError,"loadProgressError"):t("loadingProgress")}</p><p className="text-sm text-muted-foreground">{t("progressBlocked")}</p>{progressError&&<Button className="min-h-11" onClick={()=>{setProgressError("");setProgressLoading(true);setReload(n=>n+1)}}>{t("retry")}</Button>}</aside>:null;
  const subject = subjects.find(x=>x.id===subjectId);
  const lesson = subject && selected && bootLesson(subject.id,selected.id);
  if (subject && selected && lesson && readOnly) {
    const lessonKey=moduleKey(subject.id,selected.id);
    const draftKey=storageKey+":draft:"+lessonKey+":"+String(remote)+":"+lessonDraftVersion(lessonKey);
    const savedDraft=readDraft(draftKey,lesson,remote);
    const resumable=Boolean(savedDraft);
    const tapPatterns=tapPatternsForLesson(lessonKey);
    return <div lang={language} className="mx-auto max-w-3xl space-y-4 pb-8" data-testid="learning-path-reading-only">
      <Button className="min-h-11" variant="ghost" onClick={()=>{setReadOnly(false);setSelected(null)}}><ArrowLeft className="mr-2 h-4 w-4"/> {learningSubjectTitle(subject,language)}</Button>
      <header><p className="text-sm text-muted-foreground">{gradeLabel(selected.grade)}</p><h1 tabIndex={-1} className="text-2xl font-bold">{learningModuleTitle(moduleKey(subject.id,selected.id),selected,language)}</h1></header>
      {accountNotice}
      <TheoryReading lessonKey={lessonKey} lesson={lesson} language={language}/>
      {tapPatterns.length>0&&<LearningPathTapPractice patterns={tapPatterns} language={language}/>}
      {remote&&savedDraft&&savedDraft.phase!=="practice"&&<p className="text-sm text-muted-foreground">{t("expires")}</p>}
      <div className="flex flex-wrap gap-2 rounded-xl border bg-card p-4"><Button className="min-h-11 h-auto whitespace-normal" disabled={accountProgressBlocked} onClick={()=>{setReadOnly(false);setStartInPractice(true)}}>{t(resumable?"resumeTopic":"startPractice")}<ArrowRight className="ml-2 h-4 w-4"/></Button><Button className="min-h-11" variant="outline" onClick={()=>{setReadOnly(false);setSelected(null)}}>{t("backToPath")}</Button></div>
    </div>;
  }
  if (subject && selected && lesson) return (
    <div lang={language} className="mx-auto max-w-3xl space-y-4 pb-8">
      <Button className="min-h-11" variant="ghost" onClick={()=>setSelected(null)}><ArrowLeft className="mr-2 h-4 w-4"/> {learningSubjectTitle(subject,language)}</Button>
      <LessonPlayer key={moduleKey(subject.id,selected.id)} module={selected} lesson={lesson} remote={remote} lessonKey={moduleKey(subject.id,selected.id)} draftKey={storageKey+":draft:"+moduleKey(subject.id,selected.id)+":"+String(remote)+":"+lessonDraftVersion(moduleKey(subject.id,selected.id))} onPassed={()=>save(moduleKey(subject.id,selected.id))} onExit={()=>setSelected(null)} startInPractice={startInPractice} language={language} />
    </div>
  );
  if (subject) {
    const availableStages=stages.filter(s=>s.id==="all"||subject.modules.some(m=>stageFor(m.grade)===s.id));
    const active = subject.modules.filter(m=>stage==="all"||stageFor(m.grade)===stage);
    const ready = active.filter(m=>bootLesson(subject.id,m.id));
    const passed = ready.filter(m=>done.includes(moduleKey(subject.id,m.id))).length;
    const gradeGroups = [...new Set(active.map(m=>m.grade))];
    const recommended = ready.find(m=>(gradeFilter==="all"||gradeFilter===m.grade)&&!done.includes(moduleKey(subject.id,m.id)));
    return <div lang={language} className="mx-auto max-w-3xl space-y-5 pb-8">
      <Button className="min-h-11" variant="ghost" onClick={()=>{setSubjectId(null);setSelected(null);setStage("all");setGradeFilter("all")}}><ArrowLeft className="mr-2 h-4 w-4"/> {t("subjects")}</Button>
      <header><p className="text-sm text-muted-foreground">{t(remote?"path":"pathPreview")}</p><h1 tabIndex={-1} className="mt-1 text-3xl font-bold">{learningSubjectTitle(subject,language)}</h1><p className="mt-2 text-sm text-muted-foreground">{learningSubjectDescription(subject,language)}</p></header>
      {accountNotice}<Card><CardContent className="space-y-2 pt-5"><div className="flex items-center justify-between gap-2 text-sm"><span>{t("assessedAvailable")}</span><strong>{accountProgressBlocked?"—":passed} / {ready.length}</strong></div>{!accountProgressBlocked&&<Progress aria-label={t("subjectProgress",{subject:learningSubjectTitle(subject,language)})} value={ready.length ? passed/ready.length*100 : 0}/>}<p className="text-xs text-muted-foreground">{t("availableNote",{available:ready.length,total:active.length})}</p></CardContent></Card>
      <div className="space-y-2"><p className="text-sm font-semibold">{t("stage")}</p><div className="flex flex-wrap gap-2" role="group" aria-label={t("stage")}>{availableStages.map(s=><Button className="min-h-11 whitespace-normal text-left" key={s.id} variant={stage===s.id?"default":"outline"} aria-pressed={stage===s.id} onClick={()=>{setStage(s.id);setGradeFilter("all")}}>{t(s.title)}</Button>)}</div><p className="text-sm font-semibold">{t("gradeYear")}</p><div className="flex flex-wrap gap-2" role="group" aria-label={t("chooseGrade")}><Button className="min-h-11" variant={gradeFilter==="all"?"default":"outline"} aria-pressed={gradeFilter==="all"} onClick={()=>setGradeFilter("all")}>{t("allGrades")}</Button>{gradeGroups.map(g=><Button className="min-h-11" key={g} variant={gradeFilter===g?"default":"outline"} aria-pressed={gradeFilter===g} onClick={()=>setGradeFilter(g)}>{gradeLabel(g)}</Button>)}</div></div>
      {gradeGroups.filter(grade=>gradeFilter==="all"||gradeFilter===grade).map(grade=><section key={grade} className="space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{gradeLabel(grade)}</h2><span className="text-sm text-muted-foreground tabular-nums">{t("assessedCount",{passed:accountProgressBlocked?"—":ready.filter(m=>m.grade===grade&&done.includes(moduleKey(subject.id,m.id))).length,total:ready.filter(m=>m.grade===grade).length})}</span></div>{active.filter(m=>m.grade===grade).map((m,index)=>{
        const available=bootLesson(subject.id,m.id);const enabled=Boolean(available);const completed=done.includes(moduleKey(subject.id,m.id));
        const draftKey=storageKey+":draft:"+moduleKey(subject.id,m.id)+":"+String(remote)+":"+lessonDraftVersion(moduleKey(subject.id,m.id));
        const resumable=available?Boolean(readDraft(draftKey,available,remote)):false;
        return <Card key={m.id} data-testid={"learning-module-"+m.id} className={enabled?"border-primary/40":"opacity-75"}><CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3 min-w-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-medium">{completed?<CheckCircle2 className="h-5 w-5 text-emerald-500"/>:index+1}</span><div><h3 className="font-semibold">{learningModuleTitle(moduleKey(subject.id,m.id),m,language)}</h3><p className="text-xs text-muted-foreground">{t(completed?"passed":enabled?(recommended?.id===m.id?"recommended":"theoryPracticeAssessment"):"developing")}</p></div></div><div className="flex flex-wrap gap-2 sm:justify-end">{enabled&&<Button className="min-h-11" variant="outline" aria-label={t("readTheory")+": "+learningModuleTitle(moduleKey(subject.id,m.id),m,language)} onClick={()=>{setStartInPractice(false);setReadOnly(true);setSelected(m)}}><BookOpen className="mr-1 h-4 w-4"/> {t("readTheory")}</Button>}<Button className="min-h-11" disabled={!enabled||accountProgressBlocked} aria-label={t(resumable?"resume":completed?"repeat":enabled?"start":"soon")+": "+learningModuleTitle(moduleKey(subject.id,m.id),m,language)} variant={completed?"outline":"default"} onClick={()=>{setReadOnly(false);setStartInPractice(false);setSelected(m)}}>{t(resumable?"resume":completed?"repeat":enabled?"start":"soon")}{enabled&&<ArrowRight className="ml-1 h-4 w-4"/>}</Button></div></CardContent></Card>
      })}</section>)}
      {subject.id==="harmony"||subject.id==="solfedzo"?<aside className="rounded-xl border bg-muted/30 p-4 space-y-2"><h2 className="font-semibold">{t("extraPractice")}</h2><p className="text-sm text-muted-foreground">{t("extraPracticeText")}</p><Link className="inline-flex min-h-11 items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={subject.id==="harmony"?"/practice":"/audio-quiz"}>{t(subject.id==="harmony"?"openHarmony":"openEarTraining")}</Link></aside>:null}<p className="text-sm text-muted-foreground">{t("pathRecommendation")}</p>
    </div>;
  }
  return <div lang={language} className="mx-auto max-w-4xl space-y-6 pb-8">
    <header><p className="text-sm font-semibold text-primary">{t(remote?"maestroStudy":"maestroTest")}</p><h1 tabIndex={-1} className="mt-1 text-3xl font-bold">{t("paths")}</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">{t("chooseSubject")}</p></header>
    {accountNotice}<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map(s=>{const Icon=iconFor(s);const ready=s.modules.filter(m=>bootLesson(s.id,m.id));const count=ready.filter(m=>done.includes(moduleKey(s.id,m.id))).length;
        return <Card key={s.id} data-testid={"learning-subject-"+s.id} className="flex h-full flex-col border-border"><CardHeader className="flex-1"><div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-6 w-6"/></div><CardTitle>{learningSubjectTitle(s,language)}</CardTitle><CardDescription>{learningSubjectDescription(s,language)}</CardDescription></CardHeader><CardContent className="space-y-3">{ready.length>0&&<><p className="text-xs text-muted-foreground">{t("availableAssessed",{passed:accountProgressBlocked?"—":count,total:ready.length})}</p>{!accountProgressBlocked&&<Progress aria-label={t("subjectProgress",{subject:learningSubjectTitle(s,language)})} value={count/ready.length*100}/>}</>}<Button className="w-full min-h-12" disabled={!ready.length} aria-label={t("openPath")+": "+learningSubjectTitle(s,language)} variant={ready.length?"default":"outline"} onClick={()=>{setSubjectId(s.id);setStage("all");setGradeFilter("all")}}>{t(ready.length?"openPath":"later")}{ready.length>0&&<ArrowRight className="ml-2 h-4 w-4"/>}</Button></CardContent></Card>
      })}
    </div>
    <aside className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">{t(remote?"accountNotice":"previewNotice")} {t("availabilityNotice")}</aside>
  </div>;
}
