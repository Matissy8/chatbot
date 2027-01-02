"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RhythmNotation } from "./RhythmNotation";
import { planRhythm, scoreRhythm, type RhythmPattern } from "@/lib/learning-path-rhythm";
import type { Language } from "@/lib/i18n";
import { learningPathText, learningRhythmTitle, type LearningPathTextKey } from "@/lib/learning-path-localization";

type State="idle"|"counting"|"perform"|"done";
export function LearningPathTapPractice({patterns,language="lv"}:{patterns:RhythmPattern[];language?:Language}){
  const t=(key:LearningPathTextKey,params?:Record<string,string|number|null>)=>learningPathText(language,key,params);
  const [patternId,setPatternId]=useState(patterns[0]?.id??"");
  const [bpm,setBpm]=useState(60);
  const [state,setState]=useState<State>("idle");
  const [result,setResult]=useState<ReturnType<typeof scoreRhythm>|null>(null);
  const [error,setError]=useState<LearningPathTextKey|"">("");
  const [tapCount,setTapCount]=useState(0);
  const context=useRef<AudioContext|null>(null);
  const timers=useRef<ReturnType<typeof setTimeout>[]>([]);
  const running=useRef(false),alive=useRef(true);
  const captured=useRef<number[]>([]);
  const startPerf=useRef(0),endPerf=useRef(0),tol=useRef(0);
  const selected=patterns.find(p=>p.id===patternId)??patterns[0];
  const clear=useCallback(()=>{running.current=false;for(const timer of timers.current)clearTimeout(timer);timers.current=[];const ctx=context.current;context.current=null;if(ctx)void ctx.close().catch(()=>{});},[]);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;clear();};},[clear]);
  const record=useCallback((timestamp?:number)=>{if(!running.current||!Number.isFinite(startPerf.current)||!Number.isFinite(endPerf.current))return;const current=performance.now();const now=typeof timestamp==='number'&&Number.isFinite(timestamp)&&Math.abs(timestamp-current)<60000?timestamp:current;const t=now-startPerf.current;if(t< -tol.current||now>endPerf.current+tol.current)return;captured.current.push(t);setTapCount(captured.current.length);},[]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(running.current&&e.code==="Space"){e.preventDefault();if(!e.repeat)record(e.timeStamp);}};
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  },[record]);
  async function begin(){
    if(running.current||!selected)return;
    clear();running.current=true;setState("counting");setResult(null);setTapCount(0);setError("");captured.current=[];startPerf.current=Number.NaN;endPerf.current=Number.NaN;tol.current=0;
    try{
      const ctx=new AudioContext();context.current=ctx;await ctx.resume();if(!alive.current||!running.current||context.current!==ctx)return;
      const plan=planRhythm(selected,bpm);tol.current=plan.tolerance;
      const count=Number(selected.meter.split("/")[0]);
      const audioStart=ctx.currentTime+.18;
      const performanceAtAudioStart=performance.now()+(audioStart-ctx.currentTime)*1000;
      let mapping:AudioTimestamp|undefined;try{mapping=ctx.getOutputTimestamp?.();}catch{/* fallback clock */}
      const scheduledPerf=typeof mapping?.performanceTime==='number'&&mapping.performanceTime>0&&typeof mapping.contextTime==='number'&&Number.isFinite(mapping.contextTime)?mapping.performanceTime+(audioStart-mapping.contextTime)*1000:performanceAtAudioStart+((ctx.baseLatency??0)+(ctx.outputLatency??0))*1000;
      startPerf.current=scheduledPerf+count*plan.beatMs;endPerf.current=startPerf.current+plan.duration;
      for(let i=0;i<count;i++){
        const osc=ctx.createOscillator(),gain=ctx.createGain();const at=audioStart+i*plan.beatMs/1000;
        osc.type="sine";osc.frequency.value=i===0?840:600;osc.connect(gain);gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.12,at+.008);gain.gain.exponentialRampToValueAtTime(.001,at+.08);osc.start(at);osc.stop(at+.09);
      }
      timers.current.push(setTimeout(()=>{if(alive.current&&running.current){setState("perform");}},Math.max(0,startPerf.current-performance.now())));
      timers.current.push(setTimeout(()=>{if(!alive.current||!running.current)return;try{const scored=scoreRhythm(plan.expected,[...captured.current].sort((a,b)=>a-b),plan.tolerance);clear();setResult(scored);setState("done");}catch{clear();setError("rhythmScoreFailed");setState("idle");}},Math.max(0,endPerf.current+plan.tolerance-performance.now())));
    }catch{clear();setError("rhythmCountFailed");setState("idle");}
  }
  if(!selected)return null;
  const inProgress=state==="counting"||state==="perform";
  return <Card className="border-primary/30"><CardHeader><CardTitle>{t("rhythmPerform")}</CardTitle><CardDescription>{t("rhythmDescription")}</CardDescription></CardHeader><CardContent className="space-y-4">
    <div className="flex flex-wrap gap-2">{patterns.map(p=><Button key={p.id} className="min-h-11" disabled={inProgress} variant={p.id===selected.id?"default":"outline"} aria-pressed={p.id===selected.id} onClick={()=>{setPatternId(p.id);setState("idle");setResult(null)}}>{learningRhythmTitle(p,language)}</Button>)}</div>
    <RhythmNotation rhythm={selected.figures} meter={selected.meter} language={language}/>
    <label className="flex items-center gap-2 text-sm">{t("tempo")}<select className="min-h-11 rounded-lg border bg-background p-2" value={bpm} disabled={inProgress} onChange={e=>{setBpm(Number(e.target.value));setState("idle");setResult(null)}}>{[60,75,90].map(t=><option key={t} value={t}>{t}</option>)}</select></label>
    <p className="text-sm">{t("rhythmInstructions")}</p>
    {!inProgress?<Button className="min-h-11" onClick={()=>void begin()}>{t("startCount")}</Button>:<Button className="min-h-11" variant="outline" onClick={()=>{clear();setState("idle");setTapCount(0);}}>{t("stop")}</Button>}
    {inProgress&&<><p role="status" className="font-semibold">{t(state==="counting"?"listenCount":"performNow")}</p><button type="button" className="min-h-24 w-full touch-manipulation rounded-2xl border-2 border-primary bg-primary/10 text-lg font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onPointerDown={e=>{if(e.isPrimary&&e.button===0){e.preventDefault();record(e.timeStamp);}}}>{t("tapRhythm")}</button><p className="text-sm text-muted-foreground">{t("tapsCount",{count:tapCount})}</p></>}
    {error&&<p role="alert" className="text-sm text-destructive">{t(error)}</p>}
    {state==="done"&&result&&<div className="space-y-2 rounded-xl border p-3" role="status"><p className="font-semibold">{t("trialResult")}</p><p>{t("tapResult",{matched:result.matched,missed:result.missed,extra:result.extra})}</p>{result.meanError!==null&&<p className="text-sm text-muted-foreground">{t("meanError",{mean:result.meanError})}</p>}<p className="text-xs text-muted-foreground">{t("timingDisclaimer")}</p></div>}
  </CardContent></Card>;
}
