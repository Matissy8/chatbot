import { CLASSIC_TARGETS } from "./topic-listening";
import { IMPRESSIONISM_TARGETS } from "./impressionism-listening";
import type { Difficulty, QuizMode } from "./topic-listening-engine";
import type { Language } from "./i18n";

export const PACK_IDS = ["classic", "impressionism"] as const;
export type PackId = typeof PACK_IDS[number];
export const LISTENING_PACKS = { classic: CLASSIC_TARGETS, impressionism: IMPRESSIONISM_TARGETS };
export const ROUND_LEVELS = ["easy", "medium", "hard"] as const;
export const QUIZ_MODES = ["mixed", "work", "composer", "section", "theme", "feature"] as const;
export type RoundConfig = { pack: PackId; difficulty: Difficulty; language: Language; mode: QuizMode; amount: 10 | "all" };

export function listeningRoundSettings({ pack, difficulty, language, mode, amount }: RoundConfig) {
  return { difficulty, language, mode, count: amount === "all" ? LISTENING_PACKS[pack].length : 10 };
}

export function listeningRandom(seed: number) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0) / 2 ** 32;
}
