"use client";

import { Volume1, Volume2, VolumeX } from "lucide-react";
import { translate } from "@/lib/i18n";
import { useAppSession } from "@/components/providers/app-provider";

interface ChordVolumeControlProps {
  volume: number;
  isMuted: boolean;
  onVolumeChange: (value: number) => void;
  onToggleMute: () => void;
}

export function ChordVolumeControl({
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
}: ChordVolumeControlProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language,text);
  const displayPercent = isMuted ? 0 : Math.round(volume * 100);
  const VolumeIcon =
    isMuted || displayPercent === 0
      ? VolumeX
      : displayPercent < 60
        ? Volume1
        : Volume2;

  return (
    <div
      className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/80 px-2.5 py-1.5"
      aria-label={tr("Akordu skaļuma kontrole")}
    >
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={tr(isMuted ? "Ieslēgt skaņu" : "Izslēgt skaņu")}
        title={tr(isMuted ? "Ieslēgt skaņu" : "Izslēgt skaņu")}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground"
      >
        <VolumeIcon className="h-4 w-4 text-primary" />
      </button>

      <input
        type="range"
        min={0}
        max={2}
        step={0.05}
        value={isMuted ? 0 : volume}
        onChange={(event) => onVolumeChange(Number(event.target.value))}
        aria-label={tr("Akordu skaļums")}
        className="h-1.5 w-20 cursor-pointer accent-primary sm:w-24"
      />

      <span className="w-10 text-right font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
        {displayPercent}%
      </span>
    </div>
  );
}
