import { HARMONIZATION_VOICES, type StudentScore } from "./student-harmonization";
import type { VoiceName } from "./period-types";

export const MAX_STUDENT_PHOTO_BYTES = 2_500_000;
export const STUDENT_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type StudentPhotoType = (typeof STUDENT_PHOTO_TYPES)[number];
export type PhotoDraft = {
  lines: StudentScore;
  uncertain: { voice: VoiceName; bar: number }[];
};

export function isStudentPhotoType(type: string): type is StudentPhotoType {
  return STUDENT_PHOTO_TYPES.some(item => item === type);
}

export function matchesStudentPhoto(type: StudentPhotoType, bytes: Uint8Array): boolean {
  const match = (offset: number, sig: number[]) => sig.every((value, i) => bytes[offset + i] === value);
  if (type === "image/png") return match(0, [137, 80, 78, 71, 13, 10, 26, 10]);
  if (type === "image/jpeg") return match(0, [255, 216, 255]);
  return match(0, [82, 73, 70, 70]) && match(8, [87, 69, 66, 80]);
}

export function normalizePhotoDraft(raw: unknown, bars: 8 | 16): PhotoDraft {
  if (!raw || typeof raw !== "object" || !("measures" in raw) ||
      !Array.isArray(raw.measures) || raw.measures.length > bars) {
    throw new Error("Nolasījums neatbilst uzdevuma takšu skaitam.");
  }
  const byBar = new Map<number, Record<string, unknown>>();
  for (const entry of raw.measures) {
    if (!entry || typeof entry !== "object" || !Number.isInteger(entry.bar) ||
        entry.bar < 1 || entry.bar > bars || byBar.has(entry.bar)) {
      throw new Error("Taktu numerāciju nevar droši nolasīt. Uzņem skaidrāku foto.");
    }
    byBar.set(entry.bar, entry);
  }
  const uncertain: PhotoDraft["uncertain"] = [];
  const lines = {} as StudentScore;
  for (const voice of HARMONIZATION_VOICES) {
    lines[voice] = Array.from({ length: bars }, (_, index) => {
      const row = byBar.get(index + 1)?.[voice];
      const clean = typeof row === "string" && row.length <= 160 ? row.trim() : "";
      const tokens = clean ? clean.split(/ +/) : [];
      const safe = tokens.length > 0 && tokens.length <= 16 && tokens.every(token =>
        /^(?:[CDEFGAH](?:##|bb|#|b)?[2-6]|R)\/(?:w|h\.?|q\.?|8\.?|16)~?$/.test(token));
      if (!safe) {
        uncertain.push({ voice, bar: index + 1 });
        return "?";
      }
      return tokens.join(" ");
    }).join("\n");
  }
  if (uncertain.length === bars * HARMONIZATION_VOICES.length) {
    throw new Error("Nevienu takti nevarēja droši nolasīt. Uzņem skaidrāku foto vai ievadi notis ar roku.");
  }
  return { lines, uncertain };
}

export function canConfirmPhotoDraft(lines: StudentScore) {
  return HARMONIZATION_VOICES.every(voice => !lines[voice].includes("?"));
}

export function canEvaluateHarmonization(lines: StudentScore, state: { busy: boolean; hasPhotoDraft: boolean; confirmed: boolean }) {
  return !state.busy && (!state.hasPhotoDraft || (state.confirmed && canConfirmPhotoDraft(lines)));
}
