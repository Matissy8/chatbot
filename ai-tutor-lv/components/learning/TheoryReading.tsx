import { BookOpen, Lightbulb, CheckCircle2 } from "lucide-react";
import { getReadingGuide, readingReferences, getReadingRhythm, getReadingTable, readingGuideLanguage, readingText, localizedRecap } from "@/lib/learning-path-reading";
import type { Language } from "@/lib/i18n";
import type { Lesson } from "@/lib/learning-path-lessons";
import { RhythmNotation } from "./RhythmNotation";
import { ReadingKeyboard, ReadingDurationLegend, readingKeyboards } from "./ReadingDiagrams";

function StaffReadingExample({language}:{language:Language}){
  const notes=["Mi","Fa","Sol","La","Si","Do","Re","Mi","Fa"];
  return <figure className="space-y-2 rounded-xl border bg-background p-3">
    <svg viewBox="0 0 360 128" className="mx-auto w-full max-w-[500px] text-foreground" role="img" aria-label={readingText("Vijoles atslēgā deviņas secīgas pamatskaņas no pirmās līnijas Mi līdz piektajai līnijai Fa.",language)}>
      {[0,1,2,3,4].map(i=><line key={i} x1={12} x2={348} y1={88-i*16} y2={88-i*16} stroke="currentColor" strokeWidth="1.2"/>)}
      <text x="15" y="86" fontSize="68" fill="currentColor" fontFamily="Segoe UI Symbol, Noto Music, serif">𝄞</text>
      {notes.map((name,i)=>{const x=65+i*32,y=88-i*8;return <g key={i} fill="currentColor">
        <ellipse cx={x} cy={y} rx="9" ry="5.6" transform={"rotate(-14 "+x+" "+y+")"}/>
        {i<4?<line x1={x+8} y1={y} x2={x+8} y2={y-26} stroke="currentColor" strokeWidth="1.8"/>:<line x1={x-8} y1={y} x2={x-8} y2={y+26} stroke="currentColor" strokeWidth="1.8"/>}
        <text x={x} y="116" fontSize="13" textAnchor="middle">{readingText(name,language)}</text>
      </g>})}
    </svg>
    <figcaption className="text-sm text-muted-foreground">{readingText("Skaņas virzās pamīšus pa līnijām un atstarpēm. Līnijas skaiti no apakšas.",language)}</figcaption>
  </figure>;
}

export function TheoryReading({lessonKey,lesson,reference=false,language="lv"}:{lessonKey:string;lesson:Lesson;reference?:boolean;language?:Language}){
  const contentLanguage=readingGuideLanguage(lessonKey,language);
  const t=(value:string)=>readingText(value,contentLanguage);
  const guide=getReadingGuide(lessonKey,contentLanguage);
  const studyTable=getReadingTable(lessonKey,contentLanguage);
  const rhythm=getReadingRhythm(lessonKey,contentLanguage);
  const keyboard=readingKeyboards[lessonKey];
  const references=readingReferences(lessonKey,contentLanguage);
  if(!guide)return <section lang="lv" className="space-y-4 rounded-xl border bg-card p-5"><h2 className="text-xl font-semibold">{t("Teorija")}</h2>{lesson.theory.map((text,i)=><p key={i} className="leading-relaxed">{text}</p>)}</section>;
  return <article lang={contentLanguage} aria-label={t("Tēmas teorijas materiāls")} data-testid="learning-path-reading" data-lesson-key={lessonKey} className={"space-y-6 rounded-2xl border border-border bg-card p-4 sm:p-7 "+(reference?"mt-3":"")}>
    {contentLanguage!==language&&<p lang={language} role="status" className="rounded-lg border p-3 text-sm text-muted-foreground">{language==="en"?"This topic is not yet available in English. The Latvian original is shown below.":"Перевод этой темы на русский пока недоступен. Ниже приведён оригинал на латышском."}</p>}
    {contentLanguage==="en" && /\bD(?:7|65|43|2|53|63|64)\b/.test([guide.goal,guide.example,guide.pitfall,...guide.sections.map(s=>s.text)].join(" "))&&<p className="text-sm text-muted-foreground">Notation: T, S and D identify the tonic, subdominant and dominant functions used in Latvian schools. D7 means the dominant seventh chord, not necessarily a chord rooted on D. The figures indicate inversions.</p>}
    <header className="space-y-2">
      <p className="flex items-center gap-2 text-sm font-medium text-primary dark:text-violet-300"><BookOpen aria-hidden="true" className="h-4 w-4"/> {t("Mācību materiāls")}</p>
      <h2 className="text-xl font-semibold sm:text-2xl">{t("Teorija")}</h2>
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
        <p className="text-sm font-semibold">{t("Mācību mērķis")}</p>
        <p data-testid="reading-goal" className="mt-1 text-base leading-relaxed">{guide.goal}</p>
      </div>
    </header>
    {guide.sections.map((section,i)=><section key={section.title} data-testid="reading-section" className="space-y-2">
      <h3 className="text-lg font-semibold"><span className="mr-2 text-sm tabular-nums text-primary dark:text-violet-300">{i+1}.</span>{section.title}</h3>
      {section.text.split("\n\n").map((paragraph,j)=><p key={j} className="break-words text-base leading-7">{paragraph}</p>)}
    </section>)}
    {lessonKey==="theory:staff"&&<StaffReadingExample language={contentLanguage}/>}
    {keyboard&&<ReadingKeyboard spec={keyboard} language={contentLanguage}/>}
    {lessonKey==="theory:duration"&&<ReadingDurationLegend language={contentLanguage}/>}
    {studyTable&&<figure data-testid="reading-table" className="overflow-hidden rounded-xl border border-border">
      <table className="w-full table-fixed text-left text-sm">
        <caption className="bg-muted/40 px-3 py-3 text-left font-semibold">{studyTable.caption}</caption>
        <thead className="border-y border-border bg-muted/30"><tr>{studyTable.headers.map(header=><th key={header} scope="col" className="break-words px-3 py-2 align-top font-semibold">{header}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">{studyTable.rows.map(([left,right],i)=><tr key={i}><th scope="row" className="break-words px-3 py-2 align-top font-medium">{left}</th><td className="break-words px-3 py-2 align-top">{right}</td></tr>)}</tbody>
      </table>
    </figure>}
    <section data-testid="reading-example" className="space-y-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
      <h3 className="flex items-center gap-2 text-lg font-semibold"><Lightbulb className="h-5 w-5 shrink-0 text-primary dark:text-violet-300" aria-hidden="true"/> {t("Piemērs")}</h3>
      {rhythm&&<figure className="space-y-2"><RhythmNotation rhythm={rhythm.rhythm} meter={rhythm.meter} language={contentLanguage}/><figcaption className="text-sm text-muted-foreground">{rhythm.caption}</figcaption></figure>}
      <p className="break-words leading-7">{guide.example}</p>
    </section>
    <aside className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
      <h3 className="font-semibold">{t("Pievērs uzmanību")}</h3>
      <p className="mt-1 leading-relaxed">{guide.pitfall}</p>
    </aside>
    <section data-testid="reading-self-check" className="space-y-2 rounded-xl border bg-background p-4">
      <h3 className="flex items-center gap-2 text-lg font-semibold"><CheckCircle2 className="h-5 w-5 shrink-0 text-primary dark:text-violet-300" aria-hidden="true"/> {t("Pārbaudi sevi")}</h3>
      <p className="text-sm text-muted-foreground">{t("Vispirms atbildi pats. Šis uzdevums neietekmē tavu vērtējumu.")}</p>
      <p className="font-medium leading-relaxed">{guide.selfCheck.question}</p>
      <details className="group rounded-lg border border-border px-3 [&_summary]:cursor-pointer">
        <summary className="flex min-h-11 items-center gap-2 font-medium text-primary dark:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><span className="group-open:hidden">{t("Parādīt atbildi")}</span><span className="hidden group-open:inline">{t("Paslēpt atbildi")}</span> <span aria-hidden="true" className="group-open:rotate-180">▾</span></summary>
        <p className="pb-3 leading-relaxed">{guide.selfCheck.answer}</p>
      </details>
    </section>
    <details className="rounded-xl border border-border px-4">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("Īsais atkārtojums")}</summary>
      <div className="space-y-3 pb-4">{localizedRecap(lessonKey,lesson.theory,contentLanguage).map((text,i)=><p key={i} className="leading-relaxed">{text}</p>)}</div>
    </details>
    <details className="rounded-xl border border-border px-4">
      <summary className="min-h-11 cursor-pointer py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t("Papildu lasīšanai un avoti")}</summary>
      <p className="pb-2 text-sm text-muted-foreground">{t("Saites atveras jaunā cilnē.")}</p><ul className="space-y-2 pb-4 text-sm">{references.map(ref=><li key={ref.href}><a className="inline-flex min-h-11 items-center break-words text-primary dark:text-violet-300 underline underline-offset-2" href={ref.href} target="_blank" rel="noopener noreferrer">{ref.label}</a></li>)}</ul>
    </details>
  </article>;
}
