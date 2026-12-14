import type { Language } from "./i18n";

export type ListeningText = Readonly<Record<Language, string>>;
export type ListeningAnswer = Readonly<{
  id: string;
  label: ListeningText;
  aliases?: readonly string[];
  partial?: readonly string[];
}>;
export type ListeningClip = Readonly<{
  id: string;
  path: string;
  credit: string;
  url: string;
  licenseUrl?: string;
}>;
export type ListeningTarget = Readonly<{
  id: string;
  composer: ListeningAnswer;
  work: ListeningAnswer;
  section?: ListeningAnswer;
  theme?: ListeningAnswer;
  feature?: ListeningAnswer;
  explanation?: ListeningText;
  clips: readonly ListeningClip[];
  study?: Readonly<{ url: string; performer: string }>;
}>;
export type Difficulty = "easy" | "medium" | "hard";
export type ChoiceField = "composer" | "work" | "section" | "theme" | "feature";
export type WrittenField = Exclude<ChoiceField, "feature">;
export type QuizMode = ChoiceField | "mixed";
export type WrittenInput = Partial<Record<WrittenField, string>>;
export type ListeningGrade = Readonly<{
  tenths: number;
  fields: ReadonlyArray<{ field: WrittenField; earned: number; possible: number }>;
}>;
export type ListeningQuestion = Readonly<{
  id: string;
  target: ListeningTarget;
  clip: ListeningClip;
} & (
  | { kind: "written" }
  | { kind: ChoiceField; options: readonly ListeningAnswer[]; answer: ListeningAnswer }
)>;

export const listeningText = (lv: string, en: string, ru: string): ListeningText => ({ lv, en, ru });
export function listeningAnswer(id: string, label: ListeningText, aliases: readonly string[] = [], partial: readonly string[] = []): ListeningAnswer {
  return { id, label, aliases, partial };
}

export function normalizeListeningAnswer(value: string) {
  return value.toLocaleLowerCase()
    .replace(/[’'ʼ]/g, "")
    .replace(/ß/g, "ss").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/ł/g, "l")
    .normalize("NFKD").replace(/\p{M}+/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function shuffled<T>(arr: readonly T[], random: () => number) {
  const values = [...arr];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

const KINDS: readonly ChoiceField[] = ["work", "composer", "section", "theme", "feature"];

function optionPool(target: ListeningTarget, pool: readonly ListeningTarget[], kind: ChoiceField, language: Language) {
  const answer = target[kind];
  if (!answer) return [];
  const eligible = pool.filter((entry) => {
    if (kind === "section") return target.work.id === entry.work.id;
    if (kind === "theme") return target.work.id === entry.work.id && target.section?.id === entry.section?.id;
    return true;
  });
  const result = [answer];
  const ids = new Set([answer.id]);
  const names = new Set([normalizeListeningAnswer(answer.label[language])]);
  for (const entry of eligible) {
    const option = entry[kind];
    if (!option) continue;
    const label = normalizeListeningAnswer(option.label[language]);
    if (ids.has(option.id) || !label || names.has(label)) continue;
    ids.add(option.id);
    names.add(label);
    result.push(option);
  }
  return result;
}

export function availableQuizModes(pool: readonly ListeningTarget[], language: Language): QuizMode[] {
  return ["mixed", ...KINDS.filter((kind) =>
    pool.some((target) => target.clips.length > 0 && optionPool(target, pool, kind, language).length > 1),
  )];
}

export function createListeningRound(
  pool: readonly ListeningTarget[],
  config: { difficulty: Difficulty; count: number; mode: QuizMode; language: Language },
  random = Math.random,
): ListeningQuestion[] {
  const ready = pool.filter((target) => target.clips.length > 0);
  const all = shuffled(ready, random);
  const max = Number.isFinite(config.count) ? Math.max(0, Math.floor(config.count)) : all.length;
  const round: ListeningQuestion[] = [];
  // Cover distinct skills before cycling, but only when they make sense for this clip.
  const mixed = config.difficulty === "easy" ? ["work", "composer", "feature"] as const : KINDS;
  let queue = shuffled(mixed, random);
  for (const target of all) {
    if (round.length >= max) break;
    const clip = shuffled(target.clips, random)[0];
    const id = target.id;
    if (config.difficulty === "hard") {
      round.push({ id, target, clip, kind: "written" });
      continue;
    }
    const suitable = (kind: ChoiceField) => optionPool(target, pool, kind, config.language).length > 1;
    let kind: ChoiceField | undefined;
    if (config.mode === "mixed") {
      kind = queue.find(suitable);
      if (!kind) {
        queue = shuffled(mixed, random);
        kind = queue.find(suitable);
      }
      if (kind) queue = queue.filter((candidate) => candidate !== kind);
      else kind = KINDS.find(suitable);
    } else {
      kind = suitable(config.mode) ? config.mode : undefined;
    }
    if (!kind) continue;
    const [answer, ...other] = optionPool(target, pool, kind, config.language);
    const count = config.difficulty === "easy" ? 2 : 4;
    round.push({ id, target, clip, kind, answer, options: shuffled([answer, ...shuffled(other, random).slice(0, count - 1)], random) });
  }
  return round;
}

export function writtenFields(target: ListeningTarget): { field: WrittenField; answer: ListeningAnswer; possible: number }[] {
  const hasDetail = Boolean(target.section || target.theme);
  const fields: ReturnType<typeof writtenFields> = [
    { field: "composer", answer: target.composer, possible: hasDetail ? 3 : 4 },
    { field: "work", answer: target.work, possible: hasDetail ? 4 : 6 },
  ];
  if (target.section) fields.push({ field: "section", answer: target.section, possible: target.theme ? 2 : 3 });
  if (target.theme) fields.push({ field: "theme", answer: target.theme, possible: target.section ? 1 : 3 });
  return fields;
}

export function gradeListeningAnswer(target: ListeningTarget, input: WrittenInput): ListeningGrade {
  const fields = writtenFields(target).map(({ field, answer, possible }) => {
    const value = normalizeListeningAnswer((input[field] ?? "").slice(0, 180));
    const exact = Boolean(value) && [...Object.values(answer.label), ...(answer.aliases ?? [])]
      .some((alias) => normalizeListeningAnswer(alias) === value);
    const near = Boolean(value) && (answer.partial ?? []).some((alias) => normalizeListeningAnswer(alias) === value);
    return { field, possible, earned: exact ? possible : near ? Math.max(0, possible - 1) : 0 };
  });
  return { tenths: fields.reduce((sum, field) => sum + field.earned, 0), fields };
}

export function formatListeningPoints(tenths: number, language: Language) {
  return new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(tenths / 10);
}

export function listeningQuestionMax(difficulty: Difficulty) {
  return difficulty === "easy" ? 6 : difficulty === "medium" ? 8 : 10;
}

/* Integer units throughout: 1 tenth of a point × 5 XP = 50 hundredths of XP. */
export function roundListeningXp(xpHundredths: number) {
  if (!Number.isSafeInteger(xpHundredths) || xpHundredths < 0) return 0;
  return Math.floor((xpHundredths + 35) / 100);
}

export function listeningXpFromTenths(points: number) {
  return roundListeningXp(points * 50);
}

export type ListeningSubmission = { kind: "skip" } | { kind: "choice"; id: string } | { kind: "written"; fields: WrittenInput };

export function scoreListeningRound(questions: readonly ListeningQuestion[], responses: readonly ListeningSubmission[], difficulty: Difficulty) {
  if (responses.length !== questions.length || questions.length === 0) return null;
  let points = 0;
  let possible = 0;
  for (const [index, response] of responses.entries()) {
    const question = questions[index];
    if (response.kind === "skip") continue;
    const max = listeningQuestionMax(difficulty);
    if (question.kind === "written") {
      if (response.kind !== "written") return null;
      points += gradeListeningAnswer(question.target, response.fields).tenths;
    } else {
      if (response.kind !== "choice" || !question.options.some((option) => option.id === response.id)) return null;
      if (question.answer.id === response.id) points += max;
    }
    possible += max;
  }
  return { points, possible, xp: listeningXpFromTenths(points) };
}
