import { intervals, type Interval } from "./ear-training";
import { translate } from "./i18n";

const aliases = new Map<string, Interval>();
const normalizeName = (value: string) => value.normalize("NFD")
  .replace(/\p{M}+/gu, "")
  .toLowerCase()
  .trim()
  .replace(/\s+/gu, " ");

for (const key of Object.keys(intervals)) {
  const size = Number(key) as Interval;
  const name = intervals[size];
  for (const language of ["lv", "en", "ru"] as const) {
    aliases.set(normalizeName(translate(language, name)), size);
  }
}

for (const phrase of [
  "prīma", "unison", "прима",
]) aliases.set(normalizeName(phrase), 0);
for (const phrase of [
  "tritone", "palielināta kvarta", "palielinātā kvarta", "pamazināta kvinta", "pamazinātā kvinta",
  "augmented fourth", "diminished fifth", "увеличенная кварта", "уменьшённая квинта",
]) aliases.set(normalizeName(phrase), 6);

const shorthand = new Map<string, Interval>([
  ["t1", 0], ["P1", 0],
  ["m2", 1], ["l2", 2], ["M2", 2],
  ["m3", 3], ["l3", 4], ["M3", 4],
  ["t4", 5], ["P4", 5],
  ["pl4", 6], ["pm5", 6], ["A4", 6], ["d5", 6],
  ["t5", 7], ["P5", 7],
  ["m6", 8], ["l6", 9], ["M6", 9],
  ["m7", 10], ["l7", 11], ["M7", 11],
  ["t8", 12], ["P8", 12],
  ["m9", 13], ["l9", 14], ["M9", 14],
  ["m10", 15], ["l10", 16], ["M10", 16],
]);

export function parseIntervalAnswer(raw: string): Interval | null {
  const text = raw.trim();
  if (!text) return null;
  const code = text.replace(/\s+/gu, "");
  const exact = shorthand.get(code);
  if (exact !== undefined) return exact;
  // Latvian pl/pm, l and t may be capitalized. Keep m/M case-sensitive (minor/major).
  if (/^(?:pl|pm|[ltp])\d+$/iu.test(code)) {
    const safe = shorthand.get(code[0].toLowerCase() === "p" && /^[pP]\d/u.test(code)
      ? code.toUpperCase()
      : code.toLowerCase());
    if (safe !== undefined) return safe;
  }
  return aliases.get(normalizeName(text)) ?? null;
}
