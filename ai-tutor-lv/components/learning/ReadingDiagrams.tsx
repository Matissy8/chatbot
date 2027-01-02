import { RhythmNotation } from "./RhythmNotation";
import { readingText } from "@/lib/learning-path-reading";
import type { Language } from "@/lib/i18n";

export type ReadingKeyboardSpec={pitches:number[];caption:string};
export const readingKeyboards:Record<string,ReadingKeyboardSpec>={
  "theory:notes":{pitches:[0,2,4,5,7,9,11,12],caption:"Pamatskaņas Do, Re, Mi, Fa, Sol, La, Si, Do ir baltie taustiņi. Nākamajam Do ir tas pats nosaukums, bet augstāks skanējums."},
  "theory:alterations":{pitches:[4,5,11,12],caption:"Atzīmētie pāri Mi–Fa un Si–Do atrodas pustoni viens no otra: starp tiem nav melna taustiņa."},
  "theory:major":{pitches:[0,2,4,5,7,9,11,12],caption:"Do dabiskais mažors: vispirms divi toņi, tad pustonis, trīs toņi un pustonis. Visas gammas skaņas ir baltie taustiņi."},
  "theory:minor":{pitches:[0,2,3,5,7,8,10,12],caption:"Do dabiskais minors: Do–Re–Mi♭–Fa–Sol–La♭–Si♭–Do. Iekrāsoti astoņi gammas taustiņi, ieskaitot abas tonikas."},
  "theory:interval":{pitches:[0,4],caption:"Do–Mi (lielā terca). Skaņu attālums ir četri pustoņu soļi, skaitot katru blakus esošo taustiņu atstarpi, nevis abus gala taustiņus."},
  "theory:triad":{pitches:[0,4,7],caption:"Do mažora trijskanis: Do–Mi–Sol jeb 0, 4, 7 pustoņu attālumā no pamatskaņas. Atzīmes veido akorda skaņu kopu."},
  "theory:seventh":{pitches:[0,4,7,10],caption:"Fa mažora D7 skaņas ir Do–Mi–Sol–Si♭: mažora trijskanis un mazā septīma no Do."},
  "theory:modes":{pitches:[0,2,4,6,7,9,11,12],caption:"Do līdiskā skaņkārta: Do–Re–Mi–Fa♯–Sol–La–Si–Do. IV pakāpe ir paaugstināta salīdzinājumā ar Do mažoru."},
  "solfedzo:scale":{pitches:[0,2,4,5,7],caption:"Do mažora pirmās piecas pakāpes: Do (I), Re (II), Mi (III), Fa (IV), Sol (V)."},
  "solfedzo:triad":{pitches:[0,3,7],caption:"Do minora trijskanis: Do–Mi♭–Sol. Salīdzini ar Do mažoru; atšķiras vidējā skaņa, bet kvinta paliek tā pati."},
};
const whites=[{pitch:0,label:"Do"},{pitch:2,label:"Re"},{pitch:4,label:"Mi"},{pitch:5,label:"Fa"},{pitch:7,label:"Sol"},{pitch:9,label:"La"},{pitch:11,label:"Si"},{pitch:12,label:"Do"}];
const blacks=[{pitch:1,after:0},{pitch:3,after:1},{pitch:6,after:3},{pitch:8,after:4},{pitch:10,after:5}];
export function ReadingKeyboard({spec,language="lv"}:{spec:ReadingKeyboardSpec;language?:Language}){
  const marked=(p:number)=>spec.pitches.includes(p);
  return <figure data-testid="reading-keyboard" className="space-y-2 rounded-xl border border-border bg-background p-3">
    <svg viewBox="0 0 384 122" className="mx-auto w-full max-w-[500px]" role="img" aria-label={readingText(spec.caption,language)}>
      {whites.map(({pitch,label},i)=><g key={pitch}>
        <rect x={i*48+1} y="1" width="46" height="116" rx="3" fill={marked(pitch)?"#e9d5ff":"#fff"} stroke="#3f3f46" strokeWidth="1.5"/>
        {marked(pitch)&&<circle cx={i*48+24} cy="91" r="4.5" fill="#6d28d9"/>}
        <text x={i*48+24} y="111" textAnchor="middle" fill="#18181b" fontSize="13" fontWeight="600">{readingText(label,language)}</text>
      </g>)}
      {blacks.map(({pitch,after})=><g key={pitch}>
        <rect x={(after+1)*48-14} y="1" width="28" height="72" rx="3" fill={marked(pitch)?"#6d28d9":"#27272a"} stroke="#18181b" strokeWidth="1.5"/>
        {marked(pitch)&&<circle cx={(after+1)*48} cy="59" r="4.5" fill="#fff"/>}
      </g>)}
    </svg>
    <figcaption className="text-sm leading-relaxed">{readingText(spec.caption,language)}</figcaption>
    <p className="text-xs leading-relaxed text-muted-foreground">{readingText("Melnie taustiņi no kreisās: Do♯/Re♭, Re♯/Mi♭, Fa♯/Sol♭, Sol♯/La♭, La♯/Si♭. Atzīmētajiem taustiņiem ir punkts.",language)}</p>
  </figure>;
}
export function ReadingDurationLegend({language="lv"}:{language?:Language}={}){
  return <figure data-testid="reading-duration-legend" className="space-y-3 rounded-xl border bg-background p-3">
    <h3 className="font-semibold">{readingText("Nošu un paužu zīmes",language)}</h3>
    <RhythmNotation rhythm={["vesela nots","pusnots","ceturtdaļnots","astotdaļnots","sešpadsmitdaļnots"]} language={language}/>
    <p className="text-sm leading-relaxed">{readingText("No kreisās: vesela nots (4), pusnots (2), ceturtdaļnots (1), astotdaļnots (½), sešpadsmitdaļnots (¼).",language)}</p>
    <RhythmNotation rhythm={["veselpauze","puspauze","ceturtdaļpauze","astotdaļpauze","sešpadsmitdaļpauze"]} language={language}/>
    <figcaption className="text-sm leading-relaxed">{readingText("Pauzes tajā pašā ilgumu secībā. Veselpauze karājas zem līnijas, puspauze atrodas virs līnijas. Veselas takts pauzes ilgumu nosaka taktsmērs.",language)}</figcaption>
  </figure>;
}
