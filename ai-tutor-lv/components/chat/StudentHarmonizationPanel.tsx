"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { encodeVoice, HARMONIZATION_LABELS, HARMONIZATION_VOICES, reviewStudentHarmonization, type StudentScore } from "@/lib/music/student-harmonization";
import { canConfirmPhotoDraft, canEvaluateHarmonization, isStudentPhotoType, MAX_STUDENT_PHOTO_BYTES, type PhotoDraft } from "@/lib/music/student-photo-draft";
import type { MusicalPeriodData, PeriodRequirements } from "@/lib/music/period-types";

type PhotoReader = (file: File, bars: 8 | 16, signal: AbortSignal) => Promise<PhotoDraft>;

const readPhoto: PhotoReader = async (file, bars, signal) => {
  const form = new FormData();
  form.set("photo", file);
  form.set("bars", String(bars));
  const response = await fetch("/api/periods/transcribe", { method: "POST", body: form, signal });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.lines || !Array.isArray(result?.uncertain)) {
    throw new Error(result?.error ?? "Neizdevās nolasīt foto. Vari ievadīt notis ar roku.");
  }
  return result as PhotoDraft;
};

export function StudentHarmonizationPanel({ period, requirements, previewReader }: {
  period: MusicalPeriodData;
  requirements: PeriodRequirements;
  /** Injected only by the isolated test fixture. */
  previewReader?: PhotoReader;
}) {
  const given = period.mode === "bass_only" ? "bass" : "soprano";
  const blankScore = (): StudentScore => ({
    soprano: "", alto: "", tenor: "", bass: "", [given]: encodeVoice(period, given),
  });
  const [lines, setLines] = useState<StudentScore>(blankScore);
  const allowPhoto = Boolean(previewReader) || process.env.NEXT_PUBLIC_MAESTRO_SATB_PHOTO_PREVIEW === "1";
  const [photo, setPhoto] = useState<File>();
  const [thumbnail, setThumbnail] = useState<string>();
  const [draft, setDraft] = useState<PhotoDraft>();
  const [photoError, setPhotoError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => () => { if (thumbnail) URL.revokeObjectURL(thumbnail); }, [thumbnail]);

  function changePhoto(file?: File) {
    pending.current?.abort();
    pending.current = null;
    setLoading(false);
    setPhoto(undefined);
    setThumbnail(undefined);
    setDraft(undefined);
    setConfirmed(false);
    setPhotoError(undefined);
    if (draft) { setLines(blankScore()); setResult(undefined); setInputError(undefined); }
    if (!file) return;
    if (!isStudentPhotoType(file.type) || file.size <= 0 || file.size > MAX_STUDENT_PHOTO_BYTES) {
      setPhotoError("Izvēlies JPG, PNG vai WebP attēlu līdz 2,5 MB.");
      return;
    }
    setPhoto(file);
    setThumbnail(URL.createObjectURL(file));
  }

  async function transcribe() {
    if (!photo || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    setPhotoError(undefined);
    setResult(undefined);
    setInputError(undefined);
    setConfirmed(false);
    try {
      const reading = await (previewReader ?? readPhoto)(photo, period.lengthBars, controller.signal);
      if (controller.signal.aborted) return;
      setDraft(reading);
      setLines(reading.lines);
    } catch (error) {
      if (!controller.signal.aborted) setPhotoError(error instanceof Error ? error.message : "Neizdevās nolasīt foto.");
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  }
  const [result, setResult] = useState<ReturnType<typeof reviewStudentHarmonization>>();
  const [inputError, setInputError] = useState<string>();

  const canEvaluate = canEvaluateHarmonization(lines, { busy: loading, hasPhotoDraft: Boolean(draft), confirmed });

  function check() {
    if (!canEvaluate) return;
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
      <p className="text-sm text-muted-foreground">Pārbaude pēc uzdevuma nosacījumiem, nevis pēc viena parauga. {allowPhoto ? "Vari ievadīt notis vai sagatavot foto nolasījumu." : "Doto balsi nevar mainīt. Foto nolasīšana vēl nav pieejama."}</p>
      <p className="text-xs text-muted-foreground">
        Viena takts katrā rindā. Piemērs: <code>C4/q D4/q E4/h</code>. Pieraksti visas alterācijas, arī atslēgas zīmes (piem., F#4 vai Hb3).
        Ilgumi: w, h, q, 8, 16; punkts pēc ilguma, piemēram, q.; pauze R/q, saite C4/q~.
      </p>
      {allowPhoto && <div className="space-y-2 rounded-lg border border-border p-3">
        <label className="block text-sm">Uzdevuma foto
          <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block max-w-full text-xs"
            onChange={(e) => { changePhoto(e.currentTarget.files?.[0]); e.currentTarget.value = ""; }} />
        </label>
        {thumbnail && photo && <Image src={thumbnail} width={600} height={400} alt="Izvēlētais nošu foto"
          unoptimized className="max-h-56 w-auto max-w-full object-contain" />}
        <p className="text-xs text-muted-foreground">Izvēloties foto, tas netiek nosūtīts. Nolasījums aizstās zemāk ievadītās notis. Poga «Nolasīt foto» to nosūta Gemini nošu atpazīšanai un izmanto vienu AI pieprasījumu. Neiekļauj vārdu vai citus personas datus.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="min-h-[44px] rounded-lg border border-border px-3 text-sm disabled:opacity-50"
            disabled={!photo || loading || Boolean(draft)} onClick={transcribe}>{loading ? "Nolasa foto…" : "Nolasīt foto"}</button>
          {photo && <button type="button" className="min-h-[44px] px-3 text-sm underline" onClick={() => changePhoto()}>Noņemt foto</button>}
        </div>
        {photoError && <p role="alert" className="text-sm">{photoError}</p>}
        {draft && <div role="status" className="space-y-1 text-sm">
          <details className="text-xs">
            <summary className="cursor-pointer">Apskatīt uzdevumā doto balsi</summary>
            <pre className="overflow-auto">{encodeVoice(period, given)}</pre>
          </details>
          <p>Šis ir nolasījums, nevis vērtējums. Salīdzini visas notis ar foto un izlabo kļūdas.</p>
          {draft.uncertain.length > 0 && <p>Aizstāj visas rindas ar «?». Sākotnēji neskaidras vietas: {draft.uncertain
            .map(({ voice, bar }) => HARMONIZATION_LABELS[voice] + " " + bar + ". t.").join(", ")}.</p>}
        </div>}
      </div>}
      <div className="grid gap-3 md:grid-cols-2">
        {HARMONIZATION_VOICES.map((voice) => (
          <label key={voice} className="flex min-w-0 flex-col gap-1 text-sm">
            {HARMONIZATION_LABELS[voice]}{voice === given ? " (dotā balss)" : ""}
            <textarea value={lines[voice]} rows={5} maxLength={4000} readOnly={voice === given && !draft} disabled={loading} spellCheck={false}
              className="w-full rounded-lg border border-border bg-background px-2 py-1 font-mono text-base md:text-sm"
              onChange={(e) => {
                setLines(previous => ({ ...previous, [voice]: e.target.value }));
                setResult(undefined);
                setInputError(undefined);
                setConfirmed(false);
              }} />
          </label>
        ))}
      </div>
      {draft && <label className="flex min-h-[44px] items-center gap-2 text-sm">
        <input type="checkbox" checked={confirmed} disabled={!canConfirmPhotoDraft(lines)}
          onChange={e => { setConfirmed(e.target.checked); if (!e.target.checked) setResult(undefined); }} />
        Es pārbaudīju nošu nolasījumu un apstiprinu to vērtēšanai
      </label>}
      <button type="button" className="min-h-[44px] rounded-lg border border-border px-4 text-sm disabled:opacity-50"
        disabled={!canEvaluate} onClick={check}>Pārbaudīt balsis</button>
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
