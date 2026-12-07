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
  const hasStrongLanguageMarker =
    /[āčēģīķļņšūžА-яЁё]/i.test(text);
  const detectedLanguage = useMemo<TtsLanguage>(() => {
    if (fallbackLanguage === "lv" && !hasStrongLanguageMarker) {
      const normalized = text.toLowerCase();
      const hasEnglishOverride =
        /\b(the|this|that|what|how|please|explain|answer|english)\b/.test(normalized);
      if (!hasEnglishOverride) return "lv";
    }
    return detectTextLanguage(text, fallbackLanguage);
  }, [text, fallbackLanguage, hasStrongLanguageMarker]);
  const { supported, speaking, hasPreferredVoice, speak, stop } =
    useSpeechSynthesis(detectedLanguage);
  const tr = (value: string) => translate(detectedLanguage, value);

  if (!supported) return null;

  const label = tr(speaking ? "Apturēt nolasīšanu" : "Nolasīt atbildi balsī");
  const missingVoiceHint = tr("Šajā ierīcē nav atsevišķas balss šai valodai — izmantos pārlūka noklusējuma balsi");
  const latvianVoiceUnavailable =
    detectedLanguage === "lv" && !hasPreferredVoice;
  const unavailableLabel = tr("Latviešu balss šajā ierīcē nav pieejama");

  // Starting speech must happen inside this click handler: Chrome and iOS Safari block it otherwise.
  return (
    <button
      type="button"
      onClick={() => latvianVoiceUnavailable ? undefined : (speaking ? stop() : speak(text))}
      disabled={latvianVoiceUnavailable}
      aria-label={latvianVoiceUnavailable ? unavailableLabel : label}
      title={latvianVoiceUnavailable ? unavailableLabel : (!hasPreferredVoice && !speaking ? missingVoiceHint : label)}
      className={cn(
        "inline-flex min-h-9 items-center gap-1 rounded-lg px-2 py-1 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        latvianVoiceUnavailable
          ? "cursor-not-allowed text-muted-foreground opacity-60"
          : speaking
            ? "bg-primary/15 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {speaking ? (
        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>
        {latvianVoiceUnavailable
          ? tr("LV balss nav pieejama")
          : tr(speaking ? "Apturēt" : "Nolasīt")}
      </span>
      {!hasPreferredVoice && !speaking && (
        <span className="sr-only">{missingVoiceHint}</span>
      )}
    </button>
  );
}

export default SpeakMessageButton;
