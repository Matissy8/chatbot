"use client";

import React, { useState } from "react";
import { Music, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { PERIOD_STAGES } from "@/lib/music/period-stages";
import { PERIOD_KEY_OPTIONS } from "@/lib/music/period-types";
import type {
  CadenceType,
  MusicalPeriodData,
  MusicLevel,
  PeriodMode,
  PeriodStage,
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
  { id: "soprano_only", label: "Tikai soprāns", sub: "No pārbaudītas četrbalsības" },
  { id: "bass_only", label: "Tikai bass", sub: "No četrbalsības, ar funkcijām un cipariem" },
  { id: "satb_period", label: "Pilns SATB periods", sub: "Visas 4 balsis akolādē" },
] as const;

const SELECT_CLASS =
  "w-full min-h-[44px] rounded-xl border border-border bg-background px-3 text-base text-foreground md:text-sm";

export function PeriodGeneratorPanel({
  chatId,
  isGuest = false,
  onPeriodGenerated,
}: PeriodGeneratorPanelProps) {
  const [generationStage, setGenerationStage] = useState<PeriodStage | 0>(0);
  const preset = generationStage ? PERIOD_STAGES[generationStage] : undefined;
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
          ...(generationStage ? { generationStage } : {}),
          keyNameLv,
          timeSignature,
          lengthBars,
          cadenceType,
          level,
          includeSeventhChords,
          customPrompt: preset ? undefined : customPrompt,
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
        <h3 className="text-sm font-semibold text-foreground sm:text-base">
          Izveidot muzikālo periodu uz nošu līnijām
        </h3>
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
                {item.label}
              </div>
              <div className="text-[11px] text-muted-foreground">{item.sub}</div>
            </button>
          );
        })}
      </div>

      <label className="block space-y-1 text-xs">
        <span className="font-medium text-muted-foreground">Perioda treniņa pakāpe</span>
        <select
          value={generationStage}
          onChange={event => {
            const stage = Number(event.target.value);
            setGenerationStage(stage >= 1 && stage <= 4 ? stage as PeriodStage : 0);
          }}
          className={SELECT_CLASS}
        >
          <option value={0}>Brīvais režīms</option>
          {Object.entries(PERIOD_STAGES).map(([stage, item]) =>
            <option key={stage} value={stage}>{item.label}</option>
          )}
        </select>
        {preset && <p className="text-muted-foreground">{preset.rhythm} {preset.bars} taktis, 4/4; vidū puskadence, beigās pilnā autentiskā kadence.</p>}
      </label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">Tonalitāte</span>
          <select
            value={keyNameLv}
            onChange={(e) => setKeyNameLv(e.target.value)}
            className={SELECT_CLASS}
          >
            {PERIOD_KEY_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">Taktsmērs</span>
          <select
            value={preset ? "4/4" : timeSignature}
            disabled={Boolean(preset)}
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
          <span className="font-medium text-muted-foreground">Apjoms</span>
          <select
            value={preset ? preset.bars : lengthBars}
            disabled={Boolean(preset)}
            onChange={(e) => setLengthBars(Number(e.target.value) === 16 ? 16 : 8)}
            className={SELECT_CLASS}
          >
            <option value={8}>8 taktis (4+4)</option>
            <option value={16}>16 taktis (8+8)</option>
          </select>
        </label>

        <label className="space-y-1 text-xs">
          <span className="font-medium text-muted-foreground">Kadence</span>
          <select
            value={preset ? "authentic" : cadenceType}
            disabled={Boolean(preset)}
            onChange={(e) => setCadenceType(e.target.value as CadenceType)}
            className={SELECT_CLASS}
          >
            <option value="authentic">Pilnā autentiskā</option>
            <option value="plagal">Plagālā (S–T)</option>
            <option value="deceptive">Pārtrauktā (D–VI)</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs text-foreground sm:text-sm">
          <input
            type="checkbox"
            checked={preset ? generationStage !== 1 : includeSeventhChords}
            disabled={Boolean(preset)}
            onChange={(e) => setIncludeSeventhChords(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          <span>Iekļaut D7 un apvērumus (D6/5, D4/3, D2)</span>
        </label>

        <select
          value={preset ? generationStage === 1 ? "intermediate" : "high_school" : level}
          disabled={Boolean(preset)}
          aria-label="Grūtības līmenis"
          onChange={(e) => setLevel(e.target.value as MusicLevel)}
          className="min-h-[44px] rounded-xl border border-border bg-background px-3 text-base text-foreground md:text-sm"
        >
          <option value="elementary">Pamatskola (5.–8. kl.)</option>
          <option value="intermediate">Vidusskola I–II kurss</option>
          <option value="high_school">Vidusskola III–IV kurss (padziļināti)</option>
        </select>
      </div>

      <input
        type="text"
        value={preset ? "" : customPrompt}
        disabled={Boolean(preset)}
        onChange={(e) => setCustomPrompt(e.target.value)}
        maxLength={300}
        aria-label="Papildu prasības periodam"
        placeholder={preset ? "Papildu prasības var norādīt brīvajā režīmā" : "Papildu prasības, piem., vidū puskadence, frīģiskais tetrahords basā"}
        className="min-h-[44px] w-full rounded-xl border border-border bg-background px-3.5 py-2 text-base text-foreground focus:border-primary focus:outline-none md:text-sm"
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-500"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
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
          {isGuest
            ? "Pieejams tikai reģistrētiem lietotājiem"
            : isLoading
              ? "Ģenerē un pārbauda harmonijas likumus..."
              : "Ģenerēt periodu uz nošu līnijām"}
        </span>
      </button>
    </form>
  );
}

export default PeriodGeneratorPanel;
