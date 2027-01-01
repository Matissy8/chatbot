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
import { readDraft, gradeLabel, readGuestCompleted, serializeGuestCompleted, lessonDraftVersion } from "@/lib/learning-path-session";
import { LessonPlayer } from "@/components/learning/LearningPathLesson";
import { TheoryReading } from "@/components/learning/TheoryReading";
import { LearningPathTapPractice } from "@/components/learning/LearningPathTapPractice";
import { tapPatternsForLesson } from "@/lib/learning-path-rhythm";
import LegacyLearningPathPage from "@/components/learning/LegacyLearningPath";

type Stage = "all"|"beginner"|"middle"|"high";
const stageFor=(grade:Module["grade"]):Exclude<Stage,"all">=>grade==="Ievads"||grade<=4?"beginner":grade<=8?"middle":"high";
const stages: {id:Stage;title:string}[]=[{id:"all",title:"Visi posmi"},{id:"beginner",title:"Sagatavošana–4. klase"},{id:"middle",title:"5.–8. klase"},{id:"high",title:"9.–12. klase (I–IV kurss)"}];
const iconFor = (subject: Subject) => subject.id === "solfedzo" ? Headphones : subject.id === "history" ? BookOpen : subject.id === "theory" ? Music2 : GraduationCap;

export default function LearningPathPage() {
  const { session } = useAppSession();
  const storageKey = "maestro-learning-path-preview-v2:" + (session?.id ?? "guest");
  const accountEnabled=isLearningPathAccountEnabled();
  const previewEnabled=isLearningPathPreviewEnabled();
  if(!accountEnabled&&!previewEnabled)return <LegacyLearningPathPage/>;
  const remote=Boolean(session && !session.isGuest && accountEnabled);
  return <LearningPaths key={storageKey+":"+String(remote)} storageKey={storageKey} remote={remote} />;
}
function LearningPaths({storageKey,remote}: {storageKey:string;remote:boolean}) {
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
  const accountNotice=accountProgressBlocked?<aside className="rounded-xl border bg-muted/40 p-3 space-y-2" role="status"><p>{progressError||"Ielādē pārbaudīto konta progresu…"}</p><p className="text-sm text-muted-foreground">Teoriju vari lasīt arī tagad; konta pārbaudes varēsi sākt, kad progress būs ielādēts.</p>{progressError&&<Button className="min-h-11" onClick={()=>{setProgressError("");setProgressLoading(true);setReload(n=>n+1)}}>Mēģināt vēlreiz</Button>}</aside>:null;
  const subject = subjects.find(x=>x.id===subjectId);
  const lesson = subject && selected && bootLesson(subject.id,selected.id);
  if (subject && selected && lesson && readOnly) {
    const lessonKey=moduleKey(subject.id,selected.id);
    const draftKey=storageKey+":draft:"+lessonKey+":"+String(remote)+":"+lessonDraftVersion(lessonKey);
    const savedDraft=readDraft(draftKey,lesson,remote);
    const resumable=Boolean(savedDraft);
    const tapPatterns=tapPatternsForLesson(lessonKey);
    return <div lang="lv" className="mx-auto max-w-3xl space-y-4 pb-8" data-testid="learning-path-reading-only">
      <Button className="min-h-11" variant="ghost" onClick={()=>{setReadOnly(false);setSelected(null)}}><ArrowLeft className="mr-2 h-4 w-4"/> {subject.title}</Button>
      <header><p className="text-sm text-muted-foreground">{gradeLabel(selected.grade)}</p><h1 tabIndex={-1} className="text-2xl font-bold">{selected.title}</h1></header>
      {accountNotice}
      <TheoryReading lessonKey={lessonKey} lesson={lesson}/>
      {tapPatterns.length>0&&<LearningPathTapPractice patterns={tapPatterns}/>}
      {remote&&savedDraft&&savedDraft.phase!=="practice"&&<p className="text-sm text-muted-foreground">Konta pārbaudes sesija pēc 90 minūtēm bez iesniegtas pārbaudes var beigties; ja serveris norāda, sāc tēmu no jauna.</p>}
      <div className="flex flex-wrap gap-2 rounded-xl border bg-card p-4"><Button className="min-h-11 h-auto whitespace-normal" disabled={accountProgressBlocked} onClick={()=>{setReadOnly(false);setStartInPractice(true)}}>{resumable?"Turpināt nepabeigto tēmu":"Sākt praktiskos uzdevumus"}<ArrowRight className="ml-2 h-4 w-4"/></Button><Button className="min-h-11" variant="outline" onClick={()=>{setReadOnly(false);setSelected(null)}}>Atpakaļ pie mācību ceļa</Button></div>
    </div>;
  }
  if (subject && selected && lesson) return (
    <div lang="lv" className="mx-auto max-w-3xl space-y-4 pb-8">
      <Button className="min-h-11" variant="ghost" onClick={()=>setSelected(null)}><ArrowLeft className="mr-2 h-4 w-4"/> {subject.title}</Button>
      <LessonPlayer key={moduleKey(subject.id,selected.id)} module={selected} lesson={lesson} remote={remote} lessonKey={moduleKey(subject.id,selected.id)} draftKey={storageKey+":draft:"+moduleKey(subject.id,selected.id)+":"+String(remote)+":"+lessonDraftVersion(moduleKey(subject.id,selected.id))} onPassed={()=>save(moduleKey(subject.id,selected.id))} onExit={()=>setSelected(null)} startInPractice={startInPractice} />
    </div>
  );
  if (subject) {
    const availableStages=stages.filter(s=>s.id==="all"||subject.modules.some(m=>stageFor(m.grade)===s.id));
    const active = subject.modules.filter(m=>stage==="all"||stageFor(m.grade)===stage);
    const ready = active.filter(m=>bootLesson(subject.id,m.id));
    const passed = ready.filter(m=>done.includes(moduleKey(subject.id,m.id))).length;
    const gradeGroups = [...new Set(active.map(m=>m.grade))];
    const recommended = ready.find(m=>(gradeFilter==="all"||gradeFilter===m.grade)&&!done.includes(moduleKey(subject.id,m.id)));
    return <div lang="lv" className="mx-auto max-w-3xl space-y-5 pb-8">
      <Button className="min-h-11" variant="ghost" onClick={()=>{setSubjectId(null);setSelected(null);setStage("all");setGradeFilter("all")}}><ArrowLeft className="mr-2 h-4 w-4"/> Priekšmeti</Button>
      <header><p className="text-sm text-muted-foreground">{remote?"Mācību ceļš":"Mācību ceļš · priekšskatījums"}</p><h1 tabIndex={-1} className="mt-1 text-3xl font-bold">{subject.title}</h1><p className="mt-2 text-sm text-muted-foreground">{subject.description}</p></header>
      {accountNotice}<Card><CardContent className="space-y-2 pt-5"><div className="flex items-center justify-between gap-2 text-sm"><span>Pārbaudītas pieejamās tēmas</span><strong>{accountProgressBlocked?"—":passed} / {ready.length}</strong></div>{!accountProgressBlocked&&<Progress aria-label={"Priekšmeta "+subject.title+" progress"} value={ready.length ? passed/ready.length*100 : 0}/>}<p className="text-xs text-muted-foreground">Šobrīd pieejams: {ready.length} no {active.length} plānotajām tēmām. Klašu sadalījums ir Maestro ieteicamais līmenis, nevis oficiālā skolas programma.</p></CardContent></Card>
      <div className="space-y-2"><p className="text-sm font-semibold">Mācību posms</p><div className="flex flex-wrap gap-2" role="group" aria-label="Mācību posms">{availableStages.map(s=><Button className="min-h-11 whitespace-normal text-left" key={s.id} variant={stage===s.id?"default":"outline"} aria-pressed={stage===s.id} onClick={()=>{setStage(s.id);setGradeFilter("all")}}>{s.title}</Button>)}</div><p className="text-sm font-semibold">Klase / kurss</p><div className="flex flex-wrap gap-2" role="group" aria-label="Klases izvēle"><Button className="min-h-11" variant={gradeFilter==="all"?"default":"outline"} aria-pressed={gradeFilter==="all"} onClick={()=>setGradeFilter("all")}>Visas klases</Button>{gradeGroups.map(g=><Button className="min-h-11" key={g} variant={gradeFilter===g?"default":"outline"} aria-pressed={gradeFilter===g} onClick={()=>setGradeFilter(g)}>{gradeLabel(g)}</Button>)}</div></div>
      {gradeGroups.filter(grade=>gradeFilter==="all"||gradeFilter===grade).map(grade=><section key={grade} className="space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{gradeLabel(grade)}</h2><span className="text-sm text-muted-foreground tabular-nums">{accountProgressBlocked?"—":ready.filter(m=>m.grade===grade&&done.includes(moduleKey(subject.id,m.id))).length} / {ready.filter(m=>m.grade===grade).length} pārbaudītas</span></div>{active.filter(m=>m.grade===grade).map((m,index)=>{
        const available=bootLesson(subject.id,m.id);const enabled=Boolean(available);const completed=done.includes(moduleKey(subject.id,m.id));
        const draftKey=storageKey+":draft:"+moduleKey(subject.id,m.id)+":"+String(remote)+":"+lessonDraftVersion(moduleKey(subject.id,m.id));
        const resumable=available?Boolean(readDraft(draftKey,available,remote)):false;
        return <Card key={m.id} data-testid={"learning-module-"+m.id} className={enabled?"border-primary/40":"opacity-75"}><CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3 min-w-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-medium">{completed?<CheckCircle2 className="h-5 w-5 text-emerald-500"/>:index+1}</span><div><h3 className="font-semibold">{m.title}</h3><p className="text-xs text-muted-foreground">{completed?"Pārbaude nokārtota":enabled?(recommended?.id===m.id?"Ieteiktais nākamais solis · teorija, treniņš un pārbaude":"Teorija, treniņš un zināšanu pārbaude"):"Saturs izstrādē"}</p></div></div><div className="flex flex-wrap gap-2 sm:justify-end">{enabled&&<Button className="min-h-11" variant="outline" aria-label={"Lasīt teoriju: "+m.title} onClick={()=>{setStartInPractice(false);setReadOnly(true);setSelected(m)}}><BookOpen className="mr-1 h-4 w-4"/> Lasīt teoriju</Button>}<Button className="min-h-11" disabled={!enabled||accountProgressBlocked} aria-label={(resumable?"Turpināt":completed?"Atkārtot":enabled?"Sākt":"Drīzumā")+": "+m.title} variant={completed?"outline":"default"} onClick={()=>{setReadOnly(false);setStartInPractice(false);setSelected(m)}}>{resumable?"Turpināt":completed?"Atkārtot":enabled?"Sākt":"Drīzumā"}{enabled&&<ArrowRight className="ml-1 h-4 w-4"/>}</Button></div></CardContent></Card>
      })}</section>)}
      {subject.id==="harmony"||subject.id==="solfedzo"?<aside className="rounded-xl border bg-muted/30 p-4 space-y-2"><h2 className="font-semibold">Papildu praktiskais treniņš</h2><p className="text-sm text-muted-foreground">Izmanto Maestro esošos uzdevumus patstāvīgai praksei. Šie uzdevumi automātiski nepabeidz mācību tēmu.</p><Link className="inline-flex min-h-11 items-center rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={subject.id==="harmony"?"/practice":"/audio-quiz"}>{subject.id==="harmony"?"Atvērt harmonizācijas uzdevumus":"Atvērt dzirdes treniņu"}</Link></aside>:null}<p className="text-sm text-muted-foreground">Šis ir Maestro ieteicamais mācību ceļš. Ne visas izpildījuma prasmes iespējams automātiski novērtēt.</p>
    </div>;
  }
  return <div lang="lv" className="mx-auto max-w-4xl space-y-6 pb-8">
    <header><p className="text-sm font-semibold text-primary">{remote?"Maestro · mācības":"Maestro · testa versija"}</p><h1 tabIndex={-1} className="mt-1 text-3xl font-bold">Mācību ceļi</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Izvēlies priekšmetu un mācies savā tempā. No sagatavošanas klases līdz 12. klasei (IV kursam). Priekšmetus un mācību posmus vari mainīt jebkurā brīdī.</p></header>
    {accountNotice}<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map(s=>{const Icon=iconFor(s);const ready=s.modules.filter(m=>bootLesson(s.id,m.id));const count=ready.filter(m=>done.includes(moduleKey(s.id,m.id))).length;
        return <Card key={s.id} data-testid={"learning-subject-"+s.id} className="flex h-full flex-col border-border"><CardHeader className="flex-1"><div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-6 w-6"/></div><CardTitle>{s.title}</CardTitle><CardDescription>{s.description}</CardDescription></CardHeader><CardContent className="space-y-3">{ready.length>0&&<><p className="text-xs text-muted-foreground">{accountProgressBlocked?"—":count} / {ready.length} pieejamās tēmas pārbaudītas</p>{!accountProgressBlocked&&<Progress aria-label={"Priekšmeta "+s.title+" progress"} value={count/ready.length*100}/>}</>}<Button className="w-full min-h-12" disabled={!ready.length} aria-label={"Atvērt mācību ceļu: "+s.title} variant={ready.length?"default":"outline"} onClick={()=>{setSubjectId(s.id);setStage("all");setGradeFilter("all")}}>{ready.length?"Atvērt mācību ceļu":"Plānots vēlāk"}{ready.length>0&&<ArrowRight className="ml-2 h-4 w-4"/>}</Button></CardContent></Card>
      })}
    </div>
    <aside className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">{remote?"Pabeigtās pārbaudes saglabājas tavā kontā pēc vērtēšanas serverī.":"Šis ir latviešu valodas priekšskatījums. Pārbaudes rezultāti šajā pārlūka sesijā glabājas lokāli, XP un konta progress nemainās."} Gatavās tēmas ir atzīmētas atsevišķi; paredzētās tēmas nav vēl pabeigtas.</aside>
  </div>;
}
