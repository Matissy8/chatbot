export const MAX_SPEECH_CHARS = 4_000;
const maxBodyBytes = 32_000;

const voices = {
  lv: { locale: "lv-LV", female: "lv-LV-EveritaNeural", male: "lv-LV-NilsNeural" },
  en: { locale: "en-US", female: "en-US-JennyNeural", male: "en-US-GuyNeural" },
  ru: { locale: "ru-RU", female: "ru-RU-SvetlanaNeural", male: "ru-RU-DmitryNeural" },
} as const;
export type AzureLanguage = keyof typeof voices;
export type AzureVoice = "female" | "male";

export function getAzureSpeechConfig(env: NodeJS.ProcessEnv = process.env) {
  const region = env.AZURE_SPEECH_REGION?.trim();
  const key = env.AZURE_SPEECH_KEY?.trim();
  return env.NEXT_PUBLIC_AZURE_TTS_ENABLED === "1" && region && /^[a-z0-9]{2,30}$/.test(region) && key
    ? { region, key }
    : null;
}

export async function readSpeechRequest(request: Request): Promise<{ text: string; voice: AzureVoice; language: AzureLanguage } | null> {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json" || !request.body) return null;
  if (Number(request.headers.get("content-length")) > maxBodyBytes) return null;
  const reader = request.body.getReader();
  try {
    let count = 0;
    let body = "";
    const decoder = new TextDecoder("utf-8", { fatal: true });
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      count += value.byteLength;
      if (count > maxBodyBytes) {
        void reader.cancel().catch(() => undefined);
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    const input: unknown = JSON.parse(body + decoder.decode());
    if (!input || typeof input !== "object" || !("text" in input) || !("voice" in input) ||
        typeof input.text !== "string" || (input.voice !== "male" && input.voice !== "female")) return null;
    const text = input.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu, "").trim();
    if (!text || text.length > MAX_SPEECH_CHARS) return null;
    const language = "language" in input ? input.language : "lv";
    if (language !== "lv" && language !== "en" && language !== "ru") return null;
    return { text, voice: input.voice, language };
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function speechMarkup(text: string, voice: AzureVoice, language: AzureLanguage = "lv") {
  const escaped = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="' + voices[language].locale + '"><voice name="' + voices[language][voice] + '">' + escaped + "</voice></speak>";
}

type SpeechConfig = NonNullable<ReturnType<typeof getAzureSpeechConfig>>;

export async function synthesizeSpeech(config: SpeechConfig, text: string, voice: AzureVoice, request: typeof fetch = fetch, language: AzureLanguage = "lv") {
  const result = await request("https://" + config.region + ".tts.speech.microsoft.com/cognitiveservices/v1", {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": config.key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "Maestro",
    },
    body: speechMarkup(text, voice, language),
    signal: AbortSignal.timeout(15_000),
    redirect: "error",
    cache: "no-store",
  });
  const contentType = result.headers.get("content-type")?.split(";")[0];
  if (!result.ok || contentType !== "audio/mpeg") throw new Error("Speech provider unavailable");
  const audio = await result.arrayBuffer();
  if (!audio.byteLength || audio.byteLength > 5_242_880) throw new Error("Invalid speech response");
  return audio;
}
