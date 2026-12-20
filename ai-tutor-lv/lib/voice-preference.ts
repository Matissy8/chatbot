export type VoicePreference = "device" | "female" | "male";

export function parseVoicePreference(value: unknown): VoicePreference {
  return value === "female" || value === "male" ? value : "device";
}

export function canChooseAzureVoice(accountId: string | null, isGuest: boolean, flag: string | undefined) {
  return Boolean(accountId) && !isGuest && flag === "1";
}

export function resolveVoicePreference(enabled: boolean, fallback: VoicePreference, override?: VoicePreference) {
  return enabled ? override ?? fallback : "device";
}

export function voicePreferenceKey(accountId: string) {
  return "maestro:read-aloud:default:" + accountId;
}
