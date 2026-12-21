import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { StudentHarmonizationPanel } from "@/components/chat/StudentHarmonizationPanel";
import PeriodStaffRenderer from "@/components/music/PeriodStaffRenderer";
import { composeCheckedPeriod } from "@/lib/music/period-composer";
import { encodeVoice, HARMONIZATION_VOICES } from "@/lib/music/student-harmonization";
import type { PeriodRequirements } from "@/lib/music/period-types";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ManualHarmonizationFixture({ searchParams }: {
  searchParams: Promise<{ voice?: string }>;
}) {
  if (process.env.VERCEL_ENV !== "preview" ||
      process.env.VERCEL_GIT_COMMIT_REF !== "dot/satb-manual-browser-qa") notFound();

  const { voice } = await searchParams;
  const mode = voice === "bass" ? "bass_only" : "soprano_only";
  const requirements = {
    mode, keyNameLv: "C-dur", timeSignature: "4/4", lengthBars: 8,
    cadenceType: "authentic", includeSeventhChords: false,
  } satisfies PeriodRequirements;
  const exercise = composeCheckedPeriod(requirements);
  const answer = composeCheckedPeriod({ ...requirements, mode: "satb_period" });
  if (!exercise || !answer) throw Error("Invalid synthetic testing fixture");

  return <main className="mx-auto max-w-[768px] space-y-4 p-4">
    <h1 className="text-xl font-semibold">Maestro harmonizācija • izolēts pārlūka tests</h1>
    <p>Izmanto sintētisku vingrinājumu. Nekas netiek saglabāts un Gemini netiek izmantots.</p>
    <nav className="flex flex-wrap gap-4"><a className="underline" href="?voice=soprano">Tikai soprāns</a><a className="underline" href="?voice=bass">Tikai bass</a></nav>
    <PeriodStaffRenderer period={exercise} />
    <StudentHarmonizationPanel key={mode} period={exercise} requirements={requirements} />
    <details className="space-y-2"><summary>Fikstūras atsauces notis</summary>
      {HARMONIZATION_VOICES.map(v => (
        <pre className="overflow-auto" key={v} data-testid={"fixture-" + v}>{encodeVoice(answer, v)}</pre>
      ))}
    </details>
  </main>;
}
