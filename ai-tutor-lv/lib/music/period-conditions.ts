import { toDiatonicIndex, toMidi, type PeriodNote, type PeriodRequirements, type VoiceName } from "./period-types";

export type PhraseEnding = "half" | "authentic" | "plagal" | "deceptive";

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

// Recognize the same supported constraints from LV, EN and RU. Convert only known
// language phrases to the existing parser vocabulary; leave all unknown text intact
// so the deterministic validator never claims it has proved unsupported instructions.
const localizedConditionPhrases: Array<[RegExp, string]> = [
  [/(?<!\p{L})(?:half[- ]cadence|полукаденц\p{L}*|половинн\p{L}+\s+каденц\p{L}*|половинн\p{L}+\s+каданс\p{L}*)(?!\p{L})/giu, "puskadence"],
  [/(?<!\p{L})(?:(?:perfect\s+)?authentic\s+cadence|автентическ\p{L}+\s+каденц\p{L}*|автентическ\p{L}+\s+каданс\p{L}*)(?!\p{L})/giu, "autentiska kadence"],
  [/(?<!\p{L})(?:plagal\s+cadence|плагальн\p{L}+\s+каденц\p{L}*|плагальн\p{L}+\s+каданс\p{L}*)(?!\p{L})/giu, "plagala kadence"],
  [/(?<!\p{L})(?:(?:deceptive|interrupted)\s+cadence|прерванн\p{L}+\s+каденц\p{L}*|прерванн\p{L}+\s+каданс\p{L}*)(?!\p{L})/giu, "partraukta kadence"],
  [/(?<!\p{L})(?:at\s+the\s+end\s+of\s+the\s+first\s+phrase|в\s+конце\s+первого\s+предложения)(?!\p{L})/giu, "pirma teikuma beigas"],
  [/(?<!\p{L})(?:in\s+the\s+middle(?:\s+of\s+the\s+period)?|at\s+the\s+midpoint|в\s+середине(?:\s+периода)?|середина\s+периода)(?!\p{L})/giu, "perioda vidu"],
  [/(?<!\p{L})(?:at\s+the\s+end(?:\s+of\s+the\s+period)?|final\s+cadence|в\s+конце(?:\s+периода)?|в\s+заключении|заключительн\p{L}+\s+каденц\p{L}*)(?!\p{L})/giu, "perioda beigas"],
  [/(?<!\p{L})(?:phrygian\s+tetrachord|фригийск\p{L}+\s+тетрахорд\p{L}*)(?!\p{L})/giu, "frigisks tetrahords"],
  [/(?<!\p{L})(?:in\s+the\s+bass|в\s+басу|в\s+басов\p{L}+\s+голосе|бас)(?!\p{L})/giu, "basa"],
  [/(?<!\p{L})(?:in\s+the\s+soprano|soprano|в\s+сопрано|сопрано)(?!\p{L})/giu, "soprana"],
  [/(?<!\p{L})(?:in\s+the\s+alto|alto|в\s+альте|альт)(?!\p{L})/giu, "alta"],
  [/(?<!\p{L})(?:in\s+the\s+tenor|tenor|в\s+теноре|тенор)(?!\p{L})/giu, "tenora"],
  [/(?<!\p{L})(?:do\s+not|don[’\x27]t|without|exclude|not|no|не\s+включай|не\s+добавляй|не|без)(?!\p{L})/giu, "bez"],
  [/(?<!\p{L})(?:(?:include|add)(?:\s+(?:a|the))?|включи|добавь)(?!\p{L})/giu, "ieklauj"],
  [/(?<!\p{L})(?:and|и)(?!\p{L})/giu, "un"],
  [/(?<!\p{L})(?:please|пожалуйста)(?!\p{L})/giu, "ludzu"],
];

function normalizeConditionLanguage(value: string) {
  let result = value.normalize("NFC");
  for (const [pattern, replacement] of localizedConditionPhrases) result = result.replace(pattern, replacement);
  return plain(result);
}
const endingWords = "puskadenc\\w*|pusbeigu\\s+kadenc\\w*|(?:piln\\w+\\s+)?autentisk\\w+\\s+kadenc\\w*|plagal\\w+\\s+kadenc\\w*|partraukt\\w+\\s+kadenc\\w*";

function endingKind(words: string): PhraseEnding {
  if (words.startsWith("pus")) return "half";
  if (words.startsWith("plagal")) return "plagal";
  if (words.startsWith("partraukt")) return "deceptive";
  return "authentic";
}

export function readPeriodConditions(req: PeriodRequirements) {
  const prompt = normalizeConditionLanguage(req.customPrompt ?? "");
  const middleExpression = new RegExp(
    `(?:perioda\\s+vidu|vidu|vidus\\s+kadenc\\w*|pirma\\s+teikuma\\s+beigas)\\s*[:–—-]?\\s*(${endingWords})|(${endingWords})\\s+(?:perioda\\s+vidu|vidu|ka\\s+vidus\\s+kadenc\\w*|pirma\\s+teikuma\\s+beigas)`,
    "i"
  );
  const finalExpression = new RegExp(
    `(?:perioda\\s+beigas|beigas|nosleguma(?:\\s+kadenc\\w*)?)\\s*[:–—-]?\\s*(${endingWords})|(${endingWords})\\s+(?:perioda\\s+beigas|beigas|nosleguma)`,
    "i"
  );
  const midMatch = middleExpression.exec(prompt);
  const midWords = midMatch?.[1] ?? midMatch?.[2];
  const finalMatch = finalExpression.exec(prompt.replace(middleExpression, ""));
  const finalWords = finalMatch?.[1] ?? finalMatch?.[2];
  // The persisted final cadence selector has three choices. A bare "puskadence"
  // is a request for the first phrase ending, not a change to the final cadence.
  const final = finalWords ? endingKind(finalWords) : req.cadenceType ?? "authentic";
  const middle = midWords ? endingKind(midWords) : "half";
  const negation = /\b(nevis|neieklaut|neieklauj|nelieto|bez)\b/.test(prompt);
  const tetrachord = !negation && /frigis\w+\s+tetrahord\w*/.test(prompt);
  const tetrachordVoice: VoiceName | undefined =
    /\bbasa\b|\bbass\b/.test(prompt) ? "bass" :
    /\bsoprana\b|\bsoprans\b/.test(prompt) ? "soprano" :
    /\balta\b|\balts\b/.test(prompt) ? "alto" :
    /\btenora\b|\btenors\b/.test(prompt) ? "tenor" : undefined;

  // Free-form conditions are still passed through, but we must not claim to
  // have mechanically proved arbitrary instructions.
  const remaining = prompt.replace(middleExpression, "").replace(finalExpression, "")
    .replace(new RegExp(endingWords, "g"), "")
    .replace(/frigis\w+\s+tetrahord\w*/g, "")
    .replace(/\b(ieklaut|ieklauj|ieklautu|pievieno|lai|butu|un|ar|ir|ludzu|basa|bass|soprana|soprans|alta|alts|tenora|tenors|perioda|vidu|beigas|nosleguma|vidus|kadence)\b/g, "")
    .replace(/[\s.,;:–—-]/g, "");

  return { middle: negation ? "half" as const : middle, final: negation ? (req.cadenceType ?? "authentic") : final, tetrachord, tetrachordVoice, hasOtherText: negation || Boolean(remaining), explicitMiddle: Boolean(midWords) || /puskadenc|pusbeigu/.test(prompt) };
}

export const PHRASE_ENDING_DESCRIPTION: Record<PhraseEnding, string> = {
  half: "puskadence uz dominantes pamatstāvoklī (piem., K6/4–D vai T–D)",
  authentic: "pilnā autentiskā kadence D (vai D7)–T, abi akordi pamatstāvoklī, soprānā noslēdzas uz tonikas",
  plagal: "plagālā kadence S–T, abi akordi pamatstāvoklī",
  deceptive: "pārtrauktā kadence D (vai D7)–VI, abi akordi pamatstāvoklī",
};

export function containsPhrygianTetrachord(notes: PeriodNote[]): boolean {
  const compact: PeriodNote[] = [];
  for (const note of notes) {
    const prev = compact.at(-1);
    if (!prev || note.isRest || prev.isRest || toMidi(prev) !== toMidi(note) || toDiatonicIndex(prev) !== toDiatonicIndex(note)) compact.push(note);
  }
  return compact.some((_, i) => {
    const group = compact.slice(i, i + 4);
    if (group.length !== 4 || group.some(note => note.isRest)) return false;
    const steps = group.slice(1).map((note, j) => toDiatonicIndex(note) - toDiatonicIndex(group[j]));
    const semitones = group.slice(1).map((note, j) => toMidi(note) - toMidi(group[j]));
    return (steps.every(n => n === 1) && semitones.join() === "1,2,2")
      || (steps.every(n => n === -1) && semitones.join() === "-2,-2,-1");
  });
}
