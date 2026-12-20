"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Square, Volume2 } from "lucide-react";
import { useSpeechSynthesis, type TtsLanguage } from "@/lib/hooks/useSpeechSynthesis";
import { translate } from "@/lib/i18n";
import { detectTextLanguage } from "@/lib/music/detect-language";
import { cleanTextForSpeech, getMessageSpeechText, splitCloudSpeech } from "@/lib/speech-text";
import type { AzureVoice } from "@/lib/azure-speech";

import { useVoicePreference } from "@/lib/hooks/useVoicePreference";
import { canChooseAzureVoice, resolveVoicePreference, type VoicePreference } from "@/lib/voice-preference";
const deviceMessages = {
  lv: { unavailable: "Šai valodai nav lokālas ierīces balss", retry: "Ierīces balss neatskanēja. Mēģini vēlreiz." },
  en: { unavailable: "No local device voice for this language", retry: "Device playback failed. Try again." },
  ru: { unavailable: "Для этого языка нет локального голоса", retry: "Не удалось воспроизвести голос устройства. Попробуйте ещё раз." },
};
const gender = { lv: ["sieviešu", "vīriešu"], en: ["female", "male"], ru: ["женский", "мужской"] } as const;
const azureNames = { lv: ["Everita", "Nils"], en: ["Jenny", "Guy"], ru: ["Svetlana", "Dmitry"] } as const;
let stopActiveCloud: (() => void) | null = null;

const copy = {
  lv: { device: "Ierīces balss", female: "Everita (sieviešu)", male: "Nils (vīriešu)", voice: "Nolasīšanas balss", privacy: "Nospiežot «Nolasīt», atlasīto tekstu vai visu šo atbildi nosūtīs Microsoft Azure.", out: "Atlasi tekstu tikai šajā atbildē vai noņem atlasi.", error: "Azure balsi neizdevās atskaņot. Vari izvēlēties ierīces balsi.", limit: "Azure balss dienas limits sasniegts." },
  en: { device: "Device voice", female: "Everita (female)", male: "Nils (male)", voice: "Reading voice", privacy: "Play sends the selection or this entire response to Microsoft Azure.", out: "Select text only within this response or clear the selection.", error: "Azure playback failed. You can choose the device voice.", limit: "The daily Azure voice limit has been reached." },
  ru: { device: "Голос устройства", female: "Эверита (женский)", male: "Нилс (мужской)", voice: "Голос чтения", privacy: "Кнопка чтения отправит выделенный текст или весь этот ответ в Microsoft Azure.", out: "Выделите текст только в этом ответе или снимите выделение.", error: "Не удалось воспроизвести голос Azure. Можно выбрать голос устройства.", limit: "Достигнут дневной лимит Azure." },
};

interface SpeakMessageButtonProps {
  text: string;
  bodyRef: RefObject<HTMLDivElement | null>;
  fallbackLanguage?: TtsLanguage;
  isGuest?: boolean;
  accountId?: string | null;
}

export function SpeakMessageButton({ text, bodyRef, fallbackLanguage = "lv", isGuest = false, accountId = null }: SpeakMessageButtonProps) {
  const detectedLanguage = detectTextLanguage(text, fallbackLanguage);
  const { supported, speaking, hasPreferredVoice, speak, stop } = useSpeechSynthesis(detectedLanguage);
  const tr = (value: string) => translate(fallbackLanguage, value);
  const labels = copy[fallbackLanguage];
  const azureAvailable = canChooseAzureVoice(accountId, isGuest, process.env.NEXT_PUBLIC_AZURE_TTS_ENABLED);
  const { preference } = useVoicePreference(azureAvailable ? accountId : null);
  const [override, setOverride] = useState<{ accountId: string | null; voice: VoicePreference }>();
  const voice = resolveVoicePreference(azureAvailable, preference, override?.accountId === accountId ? override.voice : undefined);
  const [cloudSpeaking, setCloudSpeaking] = useState(false);
  const [error, setError] = useState("");
  const pointerText = useRef<string | null>(null);
  const ownCloud = useRef<(() => void) | null>(null);
  const active = speaking || cloudSpeaking;
  const deviceUnavailable = !supported || !hasPreferredVoice;

  useEffect(() => () => ownCloud.current?.(), []);

  async function playCloud(selected: string, cloudVoice: AzureVoice) {
    // Unlock Web Audio synchronously with the user's click (mobile autoplay rules).
    const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) {
      setError(labels.error);
      return;
    }
    const chunks = splitCloudSpeech(cleanTextForSpeech(selected));
    if (!chunks.length) return;
    stopActiveCloud?.();
    stop();
    const context = new Context();
    const abort = new AbortController();
    let source: AudioBufferSourceNode | undefined;
    const finish = () => {
      abort.abort();
      source?.disconnect();
      if (ownCloud.current === finish) {
        ownCloud.current = null;
        setCloudSpeaking(false);
      }
      if (stopActiveCloud === finish) stopActiveCloud = null;
      void context.close().catch(() => undefined);
    };
    stopActiveCloud = finish;
    ownCloud.current = finish;
    setCloudSpeaking(true);
    try {
      await context.resume();
      for (const chunk of chunks) {
        if (abort.signal.aborted) return;
        const response = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: chunk, voice: cloudVoice, language: detectedLanguage }),
          signal: abort.signal,
        });
        if (response.status === 429) {
          setError(labels.limit);
          return;
        }
        if (!response.ok) throw new Error();
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        if (abort.signal.aborted) return;
        const node = context.createBufferSource();
        source = node;
        node.buffer = buffer;
        node.connect(context.destination);
        await new Promise<void>((resolve) => {
          node.onended = () => {
            abort.signal.removeEventListener("abort", onAbort);
            resolve();
          };
          const onAbort = () => {
            try { node.stop(); } catch { /* Playback already stopped. */ }
            resolve();
          };
          abort.signal.addEventListener("abort", onAbort, { once: true });
          node.start();
        });
        node.disconnect();
        source = undefined;
      }
    } catch {
      if (!abort.signal.aborted) setError(labels.error);
    } finally {
      if (!abort.signal.aborted) finish();
    }
  }

  if (!supported && !azureAvailable) return null;

  const label = tr(active ? "Apturēt nolasīšanu" : "Nolasīt atbildi balsī");
  const unavailable = !active && voice === "device" && deviceUnavailable;
  const unavailableLabel = deviceMessages[fallbackLanguage].unavailable;
  const display = unavailable ? unavailableLabel : tr(active ? "Apturēt" : "Nolasīt");

  return (
    <div className="flex max-w-full flex-wrap items-center gap-1">
      {azureAvailable && (
        <select
          aria-label={labels.voice}
          value={voice}
          onChange={(event) => {
            if (speaking) stop();
            ownCloud.current?.();
            setError("");
            setOverride({ accountId, voice: event.target.value as VoicePreference });
          }}
          className="min-h-11 max-w-full rounded-lg border border-border bg-background px-2 text-xs"
        >
          <option value="device">{labels.device}</option>
          <option value="female">{azureNames[detectedLanguage][0]} ({gender[fallbackLanguage][0]})</option>
          <option value="male">{azureNames[detectedLanguage][1]} ({gender[fallbackLanguage][1]})</option>
        </select>
      )}
      <button
        type="button"
        onPointerDown={() => { pointerText.current = getMessageSpeechText(bodyRef.current, window.getSelection(), text); }}
        onPointerCancel={() => { pointerText.current = null; }}
        onClick={(event) => {
          if (active) {
            ownCloud.current?.();
            if (speaking) stop();
            return;
          }
          setError("");
          const selected = (event.detail > 0 ? pointerText.current : null) ?? getMessageSpeechText(bodyRef.current, window.getSelection(), text);
          pointerText.current = null;
          if (!selected) {
            setError(labels.out);
            return;
          }
          if (voice === "device" || !azureAvailable) {
            stopActiveCloud?.();
            speak(selected, () => setError(deviceMessages[fallbackLanguage].retry));
          } else {
            void playCloud(selected, voice).catch(() => setError(labels.error));
          }
        }}
        disabled={unavailable}
        aria-label={unavailable ? unavailableLabel : label}
        title={unavailable ? unavailableLabel : label}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        {active ? <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
        {display}
      </button>
      {azureAvailable && voice !== "device" && <p className="basis-full text-xs text-muted-foreground">{labels.privacy}</p>}
      {error && <p role="status" className="basis-full text-xs text-destructive">{error}</p>}
    </div>
  );
}

export default SpeakMessageButton;
