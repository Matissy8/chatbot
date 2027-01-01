"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, GraduationCap, Headphones, Music2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAppSession } from "@/components/providers/app-provider";
import { fetchJson } from "@/lib/fetch-json";
import { subjects, firstPhase, moduleKey, type Module, type Subject } from "@/lib/learning-path-curriculum";
import { isLearningPathAccountEnabled, isLearningPathPreviewEnabled } from "@/lib/learning-path-feature";
import { bootLesson } from "@/lib/learning-path-lessons";
import { readDraft, gradeLabel } from "@/lib/learning-path-session";
import { LessonPlayer } from "@/components/learning/LearningPathLesson";
import LegacyLearningPathPage from "@/components/learning/LegacyLearningPath";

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
  const [gradeFilter,setGradeFilter] = useState<Module['grade']|'all'>('all');
  const [done,setDone] = useState<string[]>([]);
  const [progressError,setProgressError]=useState("");
  const [progressLoading,setProgressLoading]=useState(remote);
  const [reload,setReload]=useState(0);
  useEffect(() => {
    if(remote){let active=true;void fetchJson<{completed:string[]}>("/api/learning/path-v2").then(result=>{if(active){setDone(result.completed);setProgressError("");}}).catch(cause=>{if(active)setProgressError(cause instanceof Error?cause.message:"Neizdevās ielādēt progresu.")}).finally(()=>{if(active)setProgressLoading(false)});return()=>{active=false};}
    let active=true;
    void Promise.resolve().then(()=>{try{const value:unknown=JSON.parse(sessionStorage.getItem(storageKey)??"[]");if(active&&Array.isArray(value))setDone(value.filter((v): v is string=>typeof v==="string"&&subjects.some(s=>s.modules.some(m=>moduleKey(s.id,m.id)===v&&bootLesson(s.id,m.id)))));}catch{/* preview works without storage */}});
    return()=>{active=false};
  }, [storageKey,remote,reload]);
  function save(key:string) {
    const next=[...new Set([...done,key])];
    setDone(next);
    if(!remote){try{sessionStorage.setItem(storageKey,JSON.stringify(next));}catch{/* optional */}}
  }
  if(remote&&(progressLoading||progressError))return <div className="mx-auto max-w-3xl space-y-3"><h1 className="text-2xl font-bold">Mācību ceļi</h1>{progressError?<><p role="alert" className="text-destructive">{progressError}</p><Button className="min-h-11" onClick={()=>{setProgressLoading(true);setReload(n=>n+1)}}>Mēģināt vēlreiz</Button></>:<p role="status">Ielādē pārbaudīto konta progresu…</p>}</div>;
  const subject = subjects.find(x=>x.id===subjectId);
  const lesson = subject && selected && bootLesson(subject.id,selected.id);
  if (subject && selected && lesson) return (
    <div className="mx-auto max-w-3xl space-y-4 pb-8">
      <Button className="min-h-11" variant="ghost" onClick={()=>setSelected(null)}><ArrowLeft className="mr-2 h-4 w-4"/> {subject.title}</Button>
      <LessonPlayer key={moduleKey(subject.id,selected.id)} module={selected} lesson={lesson} remote={remote} lessonKey={moduleKey(subject.id,selected.id)} draftKey={storageKey+":draft:"+moduleKey(subject.id,selected.id)+":"+String(remote)+":20270101b"} onPassed={()=>save(moduleKey(subject.id,selected.id))} onExit={()=>setSelected(null)} />
    </div>
  );
  if (subject) {
    const active = subject.modules.filter(firstPhase);
    const ready = active.filter(m=>bootLesson(subject.id,m.id));
    const passed = ready.filter(m=>done.includes(moduleKey(subject.id,m.id))).length;
    const gradeGroups = [...new Set(active.map(m=>m.grade))];
    const recommended = ready.find(m=>(gradeFilter==="all"||gradeFilter===m.grade)&&!done.includes(moduleKey(subject.id,m.id)));
    return <div className="mx-auto max-w-3xl space-y-5 pb-8">
      <Button className="min-h-11" variant="ghost" onClick={()=>{setSubjectId(null);setSelected(null);setGradeFilter("all")}}><ArrowLeft className="mr-2 h-4 w-4"/> Priekšmeti</Button>
      <header><p className="text-sm text-muted-foreground">{remote?"Mācību ceļš":"Mācību ceļš · priekšskatījums"}</p><h1 className="mt-1 text-3xl font-bold">{subject.title}</h1><p className="mt-2 text-sm text-muted-foreground">{subject.description}</p></header>
      <Card><CardContent className="space-y-2 pt-5"><div className="flex items-center justify-between gap-2 text-sm"><span>Pārbaudītas pieejamās tēmas</span><strong>{passed} / {ready.length}</strong></div><Progress value={ready.length ? passed/ready.length*100 : 0}/><p className="text-xs text-muted-foreground">Šobrīd pieejams: {ready.length} no {active.length} plānotajām sākuma tēmām. Klašu sadalījums ir Maestro ieteicamais līmenis, nevis oficiālā skolas programma.</p></CardContent></Card>
      <div className="flex flex-wrap gap-2" aria-label="Klases izvēle"><Button className="min-h-11" variant={gradeFilter==="all"?"default":"outline"} aria-pressed={gradeFilter==="all"} onClick={()=>setGradeFilter("all")}>Visas klases</Button>{gradeGroups.map(g=><Button className="min-h-11" key={g} variant={gradeFilter===g?"default":"outline"} aria-pressed={gradeFilter===g} onClick={()=>setGradeFilter(g)}>{gradeLabel(g)}</Button>)}</div>
      {gradeGroups.filter(grade=>gradeFilter==="all"||gradeFilter===grade).map(grade=><section key={grade} className="space-y-3"><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">{gradeLabel(grade)}</h2><span className="text-sm text-muted-foreground tabular-nums">{ready.filter(m=>m.grade===grade&&done.includes(moduleKey(subject.id,m.id))).length} / {ready.filter(m=>m.grade===grade).length} pārbaudītas</span></div>{active.filter(m=>m.grade===grade).map((m,index)=>{
        const available=bootLesson(subject.id,m.id);const enabled=Boolean(available);const completed=done.includes(moduleKey(subject.id,m.id));
        const draftKey=storageKey+":draft:"+moduleKey(subject.id,m.id)+":"+String(remote)+":20270101b";
        const resumable=available?Boolean(readDraft(draftKey,available,remote)):false;
        return <Card key={m.id} className={enabled?"border-primary/40":"opacity-75"}><CardContent className="flex flex-col gap-3 pt-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3 min-w-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted font-medium">{completed?<CheckCircle2 className="h-5 w-5 text-emerald-500"/>:index+1}</span><div><h3 className="font-semibold">{m.title}</h3><p className="text-xs text-muted-foreground">{completed?"Pārbaude nokārtota":enabled?(recommended?.id===m.id?"Ieteiktais nākamais solis · teorija, treniņš un pārbaude":"Teorija, treniņš un zināšanu pārbaude"):"Saturs izstrādē"}</p></div></div><Button className="min-h-11" disabled={!enabled} variant={completed?"outline":"default"} onClick={()=>setSelected(m)}>{resumable?"Turpināt":completed?"Atkārtot":enabled?"Sākt":"Drīzumā"}{enabled&&<ArrowRight className="ml-1 h-4 w-4"/>}</Button></CardContent></Card>
      })}</section>)}
      <p className="text-sm text-muted-foreground">5.–8. klases un mūzikas vidusskolas posmi tiks papildināti vēlāk.</p>
    </div>;
  }
  return <div className="mx-auto max-w-4xl space-y-6 pb-8">
    <header><p className="text-sm font-semibold text-primary">{remote?"Maestro · mācības":"Maestro · testa versija"}</p><h1 className="mt-1 text-3xl font-bold">Mācību ceļi</h1><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Izvēlies priekšmetu un mācies savā tempā. Sākam ar sagatavošanas un sākumskolas līmeni; priekšmetus vari mainīt jebkurā brīdī.</p></header>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {subjects.map(s=>{const Icon=iconFor(s);const ready=s.modules.filter(m=>bootLesson(s.id,m.id));const count=ready.filter(m=>done.includes(moduleKey(s.id,m.id))).length;
        return <Card key={s.id} className="flex h-full flex-col border-border"><CardHeader className="flex-1"><div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="h-6 w-6"/></div><CardTitle>{s.title}</CardTitle><CardDescription>{s.description}</CardDescription></CardHeader><CardContent className="space-y-3">{ready.length>0&&<><p className="text-xs text-muted-foreground">{count} / {ready.length} pieejamās tēmas pārbaudītas</p><Progress value={count/ready.length*100}/></>}<Button className="w-full min-h-12" disabled={!ready.length} variant={ready.length?"default":"outline"} onClick={()=>{setSubjectId(s.id);setGradeFilter("all")}}>{ready.length?"Atvērt mācību ceļu":"Plānots vēlāk"}{ready.length>0&&<ArrowRight className="ml-2 h-4 w-4"/>}</Button></CardContent></Card>
      })}
    </div>
    <aside className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">{remote?"Pabeigtās pārbaudes saglabājas tavā kontā pēc vērtēšanas serverī.":"Šis ir latviešu valodas priekšskatījums. Pārbaudes rezultāti šajā pārlūka sesijā glabājas lokāli, XP un konta progress nemainās."} Gatavās tēmas ir atzīmētas atsevišķi; paredzētās tēmas nav vēl pabeigtas.</aside>
  </div>;
}
