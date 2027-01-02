"use client";

import React, { useState } from "react";
import { translate } from "@/lib/i18n";
import { localizePeriodIssue } from "@/lib/period-ui-localization";
import { useAppSession } from "@/components/providers/app-provider";
import { Music, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { PERIOD_KEY_OPTIONS } from "@/lib/music/period-types";
import type {
  CadenceType,
  MusicalPeriodData,
  MusicLevel,
  PeriodMode,
  TimeSignature,
  ValidationReport,
} from "@/lib/music/period-types";

export interface GeneratedPeriodPayload {
  periodId: string | null;
  period: MusicalPeriodData;
  validation: ValidationReport;
}

interface PeriodGeneratorPanelProps {
  chatId?: string | null;
  isGuest?: boolean;
  onPeriodGenerated: (payload: GeneratedPeriodPayload) => void;
}

const MODE_OPTIONS = [
  { id: "soprano_only", label: "Tikai soprāns", sub: "Melodija harmonizācijai" },
  { id: "bass_only", label: "Tikai bass", sub: "Bass ar cipariem un funkcijām" },
  { id: "satb_period", label: "Pilns SATB periods", sub: "Visas 4 balsis akolādē" },
] as const;

const SELECT_CLASS =
  "w-full min-h-[44px] rounded-xl border border-border bg-background px-3 text-base text-foreground md:text-sm";

export function PeriodGeneratorPanel({
  chatId,
  isGuest = false,
  onPeriodGenerated,
}: PeriodGeneratorPanelProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language,text);
  const [mode, setMode] = useState<PeriodMode>("satb_period");
  const [keyNameLv, setKeyNameLv] = useState("C-dur");
  const [timeSignature, setTimeSignature] = useState<TimeSignature>("4/4");
  const [lengthBars, setLengthBars] = useState<8 | 16>(8);
  const [cadenceType, setCadenceType] = useState<CadenceType>("authentic");
  const [level, setLevel] = useState<MusicLevel>("intermediate");
  const [includeSeventhChords, setIncludeSeventhChords] = useState(true);
  const [customPrompt, setCustomPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/periods/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatId,
          mode,
          keyNameLv,
          timeSignature,
          lengthBars,
          cadenceType,
          level,
          includeSeventhChords,
          customPrompt,
          language,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.error || "Neizdevās uzģenerēt periodu.");
      }

      onPeriodGenerated({
        periodId: payload.periodId ?? null,
        period: payload.period,
        validation: payload.validation,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Radās kļūda perioda ģenerēšanā."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleGenerate}
      className="space-y-4 rounded-2xl border border-border bg-card p-4"
    >
      <div className="flex items-center gap-2">
        <Music className="h-5 w-5 text-primary" />
        <h3 className="text-sm font-semibold text-foreground sm:text-base">{tr("Izveidot muzikālo periodu uz nošu līnijām")}</h3>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {MODE_OPTIONS.map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={`min-h-[52px] rounded-xl border p-2.5 text-left transition ${
                active
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-muted/50"
              }`}
            >
              <div className="text-xs font-semibold text-foreground sm:text-sm">
                {tr(item.label)}
              </div>
              <div className="text-[11px] text-muted-foreground">{tr(item.sub)}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">{tr("Tonalitāte")}</span>
          <select
            value={keyNameLv}
            onChange={(e) => setKeyNameLv(e.target.value)}
            className={SELECT_CLASS}
          >
            {PERIOD_KEY_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {tr(key)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">{tr("Taktsmērs")}</span>
          <select
            value={timeSignature}
            onChange={(e) => setTimeSignature(e.target.value as TimeSignature)}
            className={SELECT_CLASS}
          >
            <option value="2/4">2/4</option>
            <option value="3/4">3/4</option>
            <option value="4/4">4/4</option>
            <option value="6/8">6/8</option>
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">{tr("Apjoms")}</span>
          <select
            value={lengthBars}
            onChange={(e) => setLengthBars(Number(e.target.value) === 16 ? 16 : 8)}
            className={SELECT_CLASS}
          >
            <option value={8}>{tr("8 taktis (4+4)")}</option>
            <option value={16}>{tr("16 taktis (8+8)")}</option>
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">{tr("Kadence")}</span>
          <select
            value={cadenceType}
            onChange={(e) => setCadenceType(e.target.value as CadenceType)}
            className={SELECT_CLASS}
          >
            <option value="authentic">{tr("Pilnā autentiskā")}</option>
            <option value="plagal">{tr("Plagālā (S–T)")}</option>
            <option value="deceptive">{tr("Pārtrauktā (D–VI)")}</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-foreground sm:text-sm">
          <input
            type="checkbox"
            checked={includeSeventhChords}
            onChange={(e) => setIncludeSeventhChords(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>{tr("Iekļaut D7 un apvērsumus (D6/5, D4/3, D2)")}</span>
        </label>

        <select
          value={level}
          aria-label={tr("Grūtības līmenis")}
          onChange={(e) => setLevel(e.target.value as MusicLevel)}
          className="min-h-[44px] rounded-xl border border-border bg-background px-3 text-base text-foreground md:text-sm"
        >
          <option value="elementary">{tr("Pamatskola (5.–8. kl.)")}</option>
          <option value="intermediate">{tr("Vidusskola I–II kurss")}</option>
          <option value="high_school">{tr("Vidusskola III–IV kurss")}</option>
        </select>
      </div>

      <input
        type="text"
        value={customPrompt}
        onChange={(e) => setCustomPrompt(e.target.value)}
        maxLength={300}
        aria-label={tr("Papildu prasības periodam")}
        placeholder={tr("Papildu prasības, piem., vidū puskadence, frīģiskais tetrahords basā")}
        className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 py-2 text-base text-foreground focus:border-primary focus:outline-none md:text-sm"
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-500"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{localizePeriodIssue(error,language)}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isGuest || isLoading}
        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        <span>
          {tr(isGuest
            ? "Pieejams tikai reģistrētiem lietotājiem"
            : isLoading
              ? "Ģenerē un pārbauda harmonijas likumus..."
              : "Ģenerēt periodu uz nošu līnijām")}
        </span>
      </button>
    </form>
  );
}

export default PeriodGeneratorPanel;
