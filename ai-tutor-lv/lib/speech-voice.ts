export type TtsLanguage = "lv" | "en" | "ru";

export const speechLocale: Record<TtsLanguage, string> = { lv: "lv-LV", en: "en-US", ru: "ru-RU" };

export function pickLocalVoice<T extends { lang: string; localService?: boolean }>(
  voices: readonly T[], language: TtsLanguage,
): T | undefined {
  const normalize = (lang: string) => lang.replaceAll("_", "-").toLowerCase();
  const candidates = voices.filter((voice) =>
    voice.localService === true && normalize(voice.lang).split("-")[0] === language
  );
  return candidates.find((voice) => normalize(voice.lang) === speechLocale[language].toLowerCase()) ?? candidates[0];
}
