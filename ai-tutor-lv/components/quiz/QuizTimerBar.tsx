"use client";

import { Timer } from "lucide-react";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";

interface QuizTimerBarProps {
  secondsLeft: number;
  progressPercent: number;
  isUrgent: boolean;
}

export function QuizTimerBar({
  secondsLeft,
  progressPercent,
  isUrgent,
}: QuizTimerBarProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);

  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Timer
            className={`h-4 w-4 ${
              isUrgent ? "animate-pulse text-red-500" : "text-primary"
            }`}
          />
          <span>{tr("Atlikušais laiks")}</span>
        </span>

        <span
          className={`tabular-nums ${
            secondsLeft === 0
              ? "text-red-500"
              : isUrgent
                ? "text-red-500"
                : "text-foreground"
          }`}
        >
          {secondsLeft === 0
            ? tr("Laiks ir beidzies!")
            : `${secondsLeft} s`}
        </span>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            isUrgent || secondsLeft === 0 ? "bg-red-500" : "bg-primary"
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
}
