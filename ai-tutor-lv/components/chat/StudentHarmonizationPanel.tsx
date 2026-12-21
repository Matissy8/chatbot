"use client";

import { useState } from "react";
import { encodeVoice, HARMONIZATION_LABELS, HARMONIZATION_VOICES, reviewStudentHarmonization, type StudentScore } from "@/lib/music/student-harmonization";
import type { MusicalPeriodData, PeriodRequirements } from "@/lib/music/period-types";

export function StudentHarmonizationPanel({ period, requirements }: { period: MusicalPeriodData; requirements: PeriodRequirements }) {
  const given = period.mode === "bass_only" ? "bass" : "soprano";
  const [lines, setLines] = useState<StudentScore>(() => ({
    soprano: "", alto: "", tenor: "", bass: "", [given]: encodeVoice(period, given),
  }));
  const [result, setResult] = useState<ReturnType<typeof reviewStudentHarmonization>>();
  const [inputError, setInputError] = useState<string>();

  function check() {
    try {
      setInputError(undefined);
      setResult(reviewStudentHarmonization(period, requirements, lines));
    } catch (error) {
      setResult(undefined);
      setInputError(error instanceof Error ? error.message : "Neizdevās nolasīt ievadi.");
    }
  }

  return (
    <details className="space-y-3 rounded-xl border border-border p-3">
      <summary className="cursor-pointer py-2 text-sm font-semibold">Pārbaudīt manu risinājumu</summary>
      <p className="text-sm text-muted-foreground">Pārbaude pēc uzdevuma nosacījumiem, nevis pēc viena parauga. Doto balsi nevar mainīt. Foto nolasīšana vēl nav pieejama.</p>
      <p className="text-xs text-muted-foreground">
        Viena takts katrā rindā. Piemērs: <code>C4/q D4/q E4/h</code>. Pieraksti visas alterācijas, arī atslēgas zīmes (piem., F#4 vai Hb3).
        Ilgumi: w, h, q, 8, 16; punkts pēc ilguma, piemēram, q.; pauze R/q, saite C4/q~.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {HARMONIZATION_VOICES.map((voice) => (
          <label key={voice} className="flex min-w-0 flex-col gap-1 text-sm">
            {HARMONIZATION_LABELS[voice]}{voice === given ? " (dotā balss)" : ""}
            <textarea value={lines[voice]} rows={5} maxLength={4000} readOnly={voice === given} spellCheck={false}
              className="w-full rounded-lg border border-border bg-background px-2 py-1 font-mono text-base md:text-sm"
              onChange={(e) => {
                setLines(previous => ({ ...previous, [voice]: e.target.value }));
                setResult(undefined);
                setInputError(undefined);
              }} />
          </label>
        ))}
      </div>
      <button type="button" className="min-h-[44px] rounded-lg border border-border px-4 text-sm" onClick={check}>Pārbaudīt balsis</button>
      {inputError && <p role="alert" className="text-sm">{inputError}</p>}
      {result && <div role="status" className="space-y-1 text-sm">
        <p>{result.errors.length ? "Atrastas problēmas automātiskajās pārbaudēs." : "Pārbaudītajos noteikumos kļūdas nav atrastas. Tas nav pilns skolotāja vērtējums."}</p>
        <ul className="list-disc ps-5">
          {[...result.errors, ...result.warnings].slice(0, 40).map((issue, i) => <li key={i}>
            {issue.severity === "warning" ? "Piezīme" : "Kļūda"}, {issue.measureNumber}. takts
            {issue.voices?.length ? " (" + issue.voices.map(voice => HARMONIZATION_LABELS[voice]).join(", ") + ")" : ""}: {issue.messageLv}
          </li>)}
        </ul>
        {result.errors.length + result.warnings.length > 40 && <p>Parādītas pirmās 40 norādes. Izlabo tās un pārbaudi vēlreiz.</p>}
      </div>}
    </details>
  );
}
