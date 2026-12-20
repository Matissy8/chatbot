import { toDiatonicIndex, toMidi, type PeriodNote, type PeriodRequirements, type VoiceName } from "./period-types";

export type PhraseEnding = "half" | "authentic" | "plagal" | "deceptive";

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

const endingWords = "puskadenc\\w*|pusbeigu\\s+kadenc\\w*|(?:piln\\w+\\s+)?autentisk\\w+\\s+kadenc\\w*|plagal\\w+\\s+kadenc\\w*|partraukt\\w+\\s+kadenc\\w*";

function endingKind(words: string): PhraseEnding {
  if (words.startsWith("pus")) return "half";
  if (words.startsWith("plagal")) return "plagal";
  if (words.startsWith("partraukt")) return "deceptive";
  return "authentic";
}

export function readPeriodConditions(req: PeriodRequirements) {
  const prompt = plain(req.customPrompt ?? "");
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
