"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/learning-path-lessons";
import { RhythmNotation } from "./RhythmNotation";
import { shuffledOptions, validAnswer } from "@/lib/learning-path-engine";
import type { Language } from "@/lib/i18n";
import { learningPathText, type LearningPathTextKey } from "@/lib/learning-path-localization";
import { localizeLearningPathQuestion } from "@/lib/learning-path-question-localization";

export function QuestionView({question,choice,setChoice,disabled,seed,language="lv"}:{question:Question;choice:string;setChoice:(s:string)=>void;disabled:boolean;seed:string;language?:Language}) {
  const t=(key:LearningPathTextKey,params?:Record<string,string|number|null>)=>learningPathText(language,key,params);
  const display=localizeLearningPathQuestion(question,language);
  const [listened,setListened]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [audioError,setAudioError]=useState(false);
  const ctx=useRef<AudioContext|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const active=useRef(true),playLock=useRef(false);
  useEffect(()=>{active.current=true;return()=>{active.current=false;playLock.current=false;if(timer.current)clearTimeout(timer.current);if(ctx.current)void ctx.current.close().catch(()=>{});};},[]);
  async function play() {
    if(playLock.current||!question.audio?.length||disabled)return;
    playLock.current=true;setPlaying(true);setListened(false);setChoice("");setAudioError(false);
    try {
      const context=ctx.current??new AudioContext();ctx.current=context;await context.resume();if(!active.current)return;
      const start=context.currentTime+.09;
      let end=0;let lastOsc:OscillatorNode|null=null;
      for(const t of question.audio){
        const o=context.createOscillator(),gain=context.createGain();
        o.type=t.wave??"sine";o.frequency.value=440*2**((t.midi-69)/12);o.connect(gain);gain.connect(context.destination);
        const a=start+t.at,b=a+t.duration;
        gain.gain.setValueAtTime(0,a);const level=Math.min(.18,Math.max(.02,t.gain??.13));gain.gain.linearRampToValueAtTime(level,a+.015);gain.gain.setValueAtTime(level,b-.02);gain.gain.linearRampToValueAtTime(0,b);
        o.start(a);o.stop(b+.01);if(t.at+t.duration>=end){end=t.at+t.duration;lastOsc=o;}
      }
      if(!lastOsc)throw new Error("Audio has no tones");
      lastOsc.onended=()=>{if(!active.current||ctx.current!==context)return;if(timer.current)clearTimeout(timer.current);const outputWait=Math.max(50,((context.baseLatency??0)+(context.outputLatency??0))*1000);timer.current=setTimeout(()=>{playLock.current=false;if(active.current){setPlaying(false);setListened(true);}},outputWait);};
      timer.current=setTimeout(()=>{if(ctx.current!==context)return;ctx.current=null;void context.close().catch(()=>{});playLock.current=false;if(active.current){setPlaying(false);setAudioError(true);setListened(false);}},(end+10)*1000);
    } catch{playLock.current=false;if(active.current){setAudioError(true);setPlaying(false);}}
  }
  const options=shuffledOptions(question,seed);
  return <div className="space-y-3" data-testid="learning-path-question" data-question-id={question.id}>
    <p data-question-prompt tabIndex={-1} className="text-lg font-semibold">{display.prompt}</p>
    {question.staffStep!==undefined&&<div className="rounded-xl border bg-card p-3"><svg viewBox="0 0 220 104" className="mx-auto w-full max-w-[280px] text-foreground" role="img" aria-label={question.staffStep%2===0?t("staffLine",{line:question.staffStep/2+1}):t("staffSpace",{space:Math.floor(question.staffStep/2)+1})}>
      {[0,1,2,3,4].map(i=><line key={i} x1={14} x2={206} y1={79-i*14} y2={79-i*14} stroke="currentColor" strokeWidth="1.5"/>)}
      <text x="21" y="77" fontSize="66" fill="currentColor" fontFamily="Segoe UI Symbol, Noto Music, serif">𝄞</text>
      <ellipse cx="145" cy={79-question.staffStep*7} rx="9" ry="6" transform={"rotate(-14 145 "+(79-question.staffStep*7)+")"} fill="currentColor"/>
      {question.staffStep<4?<line x1="153" y1={79-question.staffStep*7} x2="153" y2={47-question.staffStep*7} stroke="currentColor" strokeWidth="1.8"/>:<line x1="137" y1={79-question.staffStep*7} x2="137" y2={111-question.staffStep*7} stroke="currentColor" strokeWidth="1.8"/>}
    </svg></div>}
    {question.rhythm&&<RhythmNotation rhythm={question.rhythm} meter={question.meter} language={language}/>}{question.audio&&<div className="space-y-1"><Button className="min-h-11" variant="outline" disabled={playing||disabled} onClick={()=>void play()}><Play className="mr-2 h-4 w-4"/>{t(playing?"playing":listened?"listenAgain":"listenExample")}</Button>{audioError&&<p role="alert" className="text-sm text-destructive">{t("playbackFailed")}</p>}</div>}
    {question.inputKind==="number"?<label className="block space-y-2"><span className="text-sm font-medium">{t("enterNumberSelf")}</span><input aria-label={t("enterNumber")} className="min-h-12 w-full rounded-lg border border-border bg-background px-3 text-lg" inputMode="decimal" value={choice} maxLength={14} disabled={disabled||Boolean(question.audio)&&(!listened||playing)} onChange={event=>setChoice(event.target.value)} placeholder="..." />{choice&&!validAnswer(question,choice)&&<span className="block text-xs text-muted-foreground">{t("decimalHint")}</span>}</label>:<fieldset className="grid gap-2 sm:grid-cols-2" disabled={disabled||Boolean(question.audio)&&(!listened||playing)}><legend className="sr-only">{t("chooseAnswer")}</legend>{options.map(option=><button key={option} type="button" aria-pressed={choice===option} className={"min-h-12 rounded-lg border p-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70 "+(choice===option?"border-primary bg-primary/10 font-semibold":"border-border hover:bg-muted")} onClick={()=>setChoice(option)}>{option==="Augstāka"?"↑ ":option==="Zemāka"?"↓ ":option==="Tāda pati"?"= ":""}{display.optionLabel(option)}</button>)}</fieldset>}
  </div>;
}
