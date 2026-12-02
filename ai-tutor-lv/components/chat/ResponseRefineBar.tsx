"use client";

import { BookOpen, HelpCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import type { RefineStyle } from "@/lib/music/tutor-modes";

interface ResponseRefineBarProps {
  disabled?: boolean;
  onRefine: (style: RefineStyle) => void;
}

const buttonClass =
  "inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

export function ResponseRefineBar({ disabled = false, onRefine }: ResponseRefineBarProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const neutral = "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground";

  return (
    <div role="group" aria-label={tr("Skaidrojuma pielāgošana")} className="mt-2 flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onRefine("different")}
        className={cn(buttonClass, "border-amber-500/40 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300")}
      >
        <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{tr("Nesaprotu — paskaidro citādi")}</span>
      </button>
      <button type="button" disabled={disabled} onClick={() => onRefine("simpler")} className={cn(buttonClass, neutral)}>
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{tr("Vienkāršāk")}</span>
      </button>
      <button type="button" disabled={disabled} onClick={() => onRefine("deeper")} className={cn(buttonClass, neutral)}>
        <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{tr("Dziļāk")}</span>
      </button>
    </div>
  );
}

export default ResponseRefineBar;
