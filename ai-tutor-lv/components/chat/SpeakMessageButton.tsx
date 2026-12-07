"use client";

import { useMemo } from "react";
import { Square, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpeechSynthesis, type TtsLanguage } from "@/lib/hooks/useSpeechSynthesis";
import { translate } from "@/lib/i18n";
import { detectTextLanguage } from "@/lib/music/detect-language";

interface SpeakMessageButtonProps {
  text: string;
  fallbackLanguage?: TtsLanguage;
}

export function SpeakMessageButton({ text, fallbackLanguage = "lv" }: SpeakMessageButtonProps) {
  const detectedLanguage = useMemo<TtsLanguage>(
    () => detectTextLanguage(text, fallbackLanguage),
    [text, fallbackLanguage]
  );
  const { supported, speaking, hasPreferredVoice, speak, stop } =
    useSpeechSynthesis(detectedLanguage);
  const tr = (value: string) => translate(detectedLanguage, value);

  if (!supported) return null;

  const label = tr(speaking ? "Apturēt nolasīšanu" : "Nolasīt atbildi balsī");
  const missingVoiceHint = tr("Šajā ierīcē nav atsevišķas balss šai valodai — izmantos pārlūka noklusējuma balsi");

  // Starting speech must happen inside this click handler: Chrome and iOS Safari block it otherwise.
  return (
    <button
      type="button"
      onClick={() => (speaking ? stop() : speak(text))}
      aria-label={label}
      title={!hasPreferredVoice && !speaking ? missingVoiceHint : label}
      className={cn(
        "inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        speaking ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {speaking ? (
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{tr(speaking ? "Apturēt" : "Nolasīt")}</span>
      {!hasPreferredVoice && !speaking && (
        <span className="sr-only">{missingVoiceHint}</span>
      )}
    </button>
  );
}

export default SpeakMessageButton;
