import type { Language } from "@/lib/i18n";
import { learningPathText, learningRhythmFigure } from "@/lib/learning-path-localization";

export function RhythmNotation({rhythm,meter,language="lv"}:{rhythm:string[];meter?:string;language?:Language}) {
  if(!rhythm.length)return null;
  const rhythmNaturalWidth=rhythm.length*52+(meter?62:20);
  const rhythmWidth=Math.max(220,rhythmNaturalWidth);
  const rhythmOffset=(rhythmWidth-rhythmNaturalWidth)/2;
  return (
<div className="rounded-xl border bg-card p-3"><svg viewBox={"0 0 "+rhythmWidth+" 90"} className="mx-auto w-full max-w-[390px] text-foreground" role="img" aria-label={(meter?learningPathText(language,"meterCaption",{meter}):"")+learningPathText(language,"rhythmNotation",{figures:rhythm.map(name=>learningRhythmFigure(name,language)).join(", ")})}>
       <line x1={rhythmOffset+5} x2={rhythmOffset+rhythmNaturalWidth-5} y1="53" y2="53" stroke="currentColor" strokeWidth="1" opacity=".75"/>
       {meter&&<g fontSize="18" fontWeight="bold" fill="currentColor"><text x={rhythmOffset+12} y="46">{meter.split("/")[0]}</text><text x={rhythmOffset+12} y="68">{meter.split("/")[1]}</text></g>}
       {rhythm.map((kind,i)=>{const x=rhythmOffset+(meter?58:25)+i*52; const dotted=kind.startsWith("punktēta "); const base=kind.replace("punktēta ",""); const rest=base.includes("pauze"); const whole=base==="vesela nots";const half=base==="pusnots";const eighth=base==="astotdaļnots";const sixteenth=base==="sešpadsmitdaļnots";
         return <g key={i} fill="currentColor">
         {rest?(base==="puspauze"||base==="veselpauze"?<rect x={x-8} y={base==="puspauze"?47:53} width="16" height="6"/>:<text x={x-10} y="65" fontSize="40" fontFamily="Segoe UI Symbol, Noto Music, serif">{base==="ceturtdaļpauze"?"𝄽":base==="sešpadsmitdaļpauze"?"𝄿":"𝄾"}</text>):<>
           <ellipse cx={x} cy="53" rx={whole?12:9} ry="6" fill={whole||half?"none":"currentColor"} stroke="currentColor" strokeWidth={whole||half?"2.5":"0"} transform={"rotate(-14 "+x+" 53)"}/>
           {!whole&&<line x1={x+8} x2={x+8} y1="52" y2="19" stroke="currentColor" strokeWidth="1.8"/>}
           {(eighth||sixteenth)&&<path d={"M "+(x+8)+" 19 Q "+(x+27)+" 27 "+(x+11)+" 40 Q "+(x+19)+" 28 "+(x+8)+" 27 Z"}/>}
           {sixteenth&&<path d={"M "+(x+8)+" 27 Q "+(x+27)+" 35 "+(x+11)+" 48 Q "+(x+19)+" 36 "+(x+8)+" 35 Z"}/>}{dotted&&<circle cx={x+16} cy="48" r="2.3"/>}
         </>}
         </g>
       })}
     </svg></div>
  );
}
