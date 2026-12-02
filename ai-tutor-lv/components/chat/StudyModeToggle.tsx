"use client";

import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";

interface StudyModeToggleProps {
  enabled: boolean;
  onToggle: (nextValue: boolean) => void;
  disabled?: boolean;
}

export function StudyModeToggle({ enabled, onToggle, disabled = false }: StudyModeToggleProps) {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const label = tr("Mācību režīms");
  const hint = tr(
    enabled
      ? "Mācību režīms ieslēgts: Maestro palīdzēs nonākt līdz atbildei pa soļiem"
      : "Ieslēgt Mācību režīmu (nepasaka atbildi uzreiz)"
  );

  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={enabled}
      aria-label={label}
      title={hint}
      onClick={() => onToggle(!enabled)}
      className={cn(
        "inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
        enabled
          ? "border-primary bg-primary/15 text-primary"
          : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <GraduationCap className="h-5 w-5 shrink-0 stroke-[1.75]" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export default StudyModeToggle;
