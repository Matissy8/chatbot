export type SupportedLanguage = "lv" | "en" | "ru";

const LV_COMMON_WORDS = new Set([
  "un", "ir", "vai", "ka", "kas", "par", "no", "uz", "ar", "pie", "man", "mani",
  "ludzu", "paskaidro", "izskaidro", "uzraksti", "kapec", "kura", "kurs", "cik", "so",
  "tas", "ta", "nav", "bus", "var", "vari", "akords", "gamma", "tonalitate",
  "intervals", "solfedzo", "notis", "takti", "atrisinas", "minora", "majora",
  "ko", "ka", "kads", "kada", "kadas", "kadi", "palidzi", "dod", "atbildi",
]);

const EN_COMMON_WORDS = new Set([
  "the", "is", "are", "what", "how", "why", "can", "you", "please", "explain",
  "write", "give", "me", "in", "of", "to", "for", "with", "and", "or", "chord",
  "scale", "key", "interval", "solfege", "notes", "measure", "resolution",
  "minor", "major", "help", "understand", "this", "that", "tell", "answer",
  "meaning", "word", "does", "do", "mean", "about", "not", "which", "would",
]);

// Remove quotation and code spans before inferring an instruction from them. A learner
// may quote a word, a title, notation, or an example that itself names a language.
function unquoted(text: string): string {
  return text.normalize("NFC")
    .replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60|\x60[^\x60\n]*\x60/g, " ")
    .replace(/"[^"\n]*"|“[^”\n]*”|„[^”\n]*”|„[^“\n]*“|«[^»\n]*»|‘[^’\n]*’|(?<![\p{L}])'[^'\n]*'(?![\p{L}])/gu, " ");
}

const explicitPhrases: Array<{ language: SupportedLanguage; pattern: RegExp }> = [
  { language: "lv", pattern: /(?<![\p{L}])(?:(?:in|into)\s+latvian|latviešu\s+valodā|latviesu\s+valoda|latviski|по[- ]латышски|на\s+латышском(?:\s+языке)?)(?![\p{L}])/giu },
  { language: "en", pattern: /(?<![\p{L}])(?:(?:in|into)\s+english|angļu\s+valodā|anglu\s+valoda|angliski|по[- ]английски|на\s+английском(?:\s+языке)?)(?![\p{L}])/giu },
  { language: "ru", pattern: /(?<![\p{L}])(?:(?:in|into)\s+russian|krievu\s+valodā|krievu\s+valoda|krieviski|по[- ]русски|на\s+русском(?:\s+языке)?)(?![\p{L}])/giu },
];

// A language name alone is not an instruction ("English horn", "Latvian music").
// Phrases inside clauses about works, words or titles are not reply directives either.
const languageName = /^(?:latvian|latviešu|latviesu|латышский|english|angļu|anglu|английский|russian|krievu|русский)$/iu;
const replyRequest = /(?:\b(?:reply|answer|respond|explain|write|speak|tell|translate|say|switch|continue)\b|(?<!\p{L})(?:atbildi|atbildēt|atbildet|paskaidro|izskaidro|uzraksti|runā|runa|raksti|iztulko|stāsti|stasti|turpini|pārej|parej|ответь|отвечай|ответите|объясни|объясните|пиши|напиши|говори|расскажи|переведи|перейди|продолжай)(?!\p{L}))/iu;
const negative = /(?:\b(?:do\s+not|don['’]t|not|never|instead\s+of|rather\s+than)\b|(?<!\p{L})(?:ne|nevis|neatbildi|neraksti|nerunā|nelieto|не|вместо|никогда)(?!\p{L}))/iu;

// Return the last *positive* explicit reply language in this message. The decision
// is deliberately separate from ordinary language detection and never reads attachments.
export function detectExplicitLanguageOverride(text: string): SupportedLanguage | null {
  const clean = unquoted(text).trim();
  if (languageName.test(clean.replace(/[.!?]+$/, ""))) {
    if (/^(?:latvian|latviešu|latviesu|латышский)/iu.test(clean)) return "lv";
    if (/^(?:english|angļu|anglu|английский)/iu.test(clean)) return "en";
    return "ru";
  }
  const matches: Array<{ index: number; language: SupportedLanguage }> = [];
  for (const {language, pattern} of explicitPhrases) {
    for (const match of clean.matchAll(pattern)) {
      const index = match.index ?? 0;
      const before = clean.slice(0, index);
      const after = clean.slice(index + match[0].length);
      // Examine the current clause rather than a previous negation/request.
      const clauseBefore = before.split(/[.!?;,\n]|(?:\bbut\b|\bhowever\b|\bbet\b|(?<!\p{L})(?:но|а)(?!\p{L}))/iu).at(-1)?.trim() ?? "";
      const clauseAfter = after.split(/[.!?;,\n]/u)[0].trim();
      const lastRequest = Array.from(clauseBefore.matchAll(new RegExp(replyRequest.source, "giu"))).at(-1);
      const recent = lastRequest?.index != null ? clauseBefore.slice(Math.max(0, lastRequest.index - 16)) : clauseBefore;
      if (negative.test(recent)) continue;
      // A language word explicitly mentioned as a term is a subject of study, not a direction.
      if (!/^(?:in|into)\s+/iu.test(match[0]) && /(?:\b(?:word|term|expression)\b|(?<!\p{L})(?:vārdu|vards|vārds|terminu|termins|izteicienu|слово|термин|выражение)(?!\p{L}))\s*$/iu.test(clauseBefore)) continue;
      const shortDirective = /^(?:(?:please|lūdzu|ludzu|пожалуйста|then|actually|instead|rather|tad|labāk|labak|tomēr|tomer|потом|лучше|тогда)\s*)*$/iu.test(clauseBefore)
        && /^(?:please|lūdzu|ludzu|пожалуйста)?\s*$/iu.test(clauseAfter);
      const trailingDirective = !clauseAfter && (clauseBefore.length === 0 || lastRequest !== undefined || /[,;.!?]\s*$/u.test(before));
      const requestClause = lastRequest !== undefined || replyRequest.test(clauseAfter);
      // "Explain the meaning of the word Latvian" is not a request for Latvian output.
      // Require a grammatical language phrase plus a recognized imperative or short standalone instruction.
      if (shortDirective || trailingDirective || requestClause) matches.push({index, language});
    }
  }
  return matches.sort((a, b) => a.index - b.index).at(-1)?.language ?? null;
}

export function detectTextLanguage(
  rawText: string,
  fallbackLanguage: SupportedLanguage = "lv"
): SupportedLanguage {
  const cleaned = unquoted(rawText).trim();
  if (!cleaned) return fallbackLanguage;
  const words = cleaned.toLowerCase().match(/\p{L}+/gu) ?? [];
  let lvScore = 0;
  let enScore = 0;
  let ruScore = 0;
  for (const word of words) {
    if (/[а-яё]/iu.test(word)) {
      ruScore += 2;
      continue;
    }
    const normalized = word.normalize("NFD").replace(/\p{M}/gu, "");
    if (LV_COMMON_WORDS.has(normalized)) lvScore += 2;
    if (EN_COMMON_WORDS.has(normalized)) enScore += 2;
    // A single foreign musical term should not outweigh the surrounding grammar.
    if (/[āčēģīķļņšūž]/iu.test(word)) lvScore += 1;
  }
  const scores = { lv: lvScore, en: enScore, ru: ruScore };
  const max = Math.max(lvScore, enScore, ruScore);
  if (!max) return fallbackLanguage;
  const tied = (["lv", "en", "ru"] as const).filter(language => scores[language] === max);
  return tied.length === 1 ? tied[0] : fallbackLanguage;
}

export function resolveReplyLanguage(
  userMessage: string,
  selectedUiLanguage: SupportedLanguage = "lv"
): SupportedLanguage {
  return detectExplicitLanguageOverride(userMessage)
    ?? detectTextLanguage(userMessage, selectedUiLanguage);
}

/** For dedicated tools, the explicitly selected interface language takes precedence over a stale profile. */
export function resolveSelectedLanguage(requested: unknown, profile?: unknown): SupportedLanguage {
  return requested === "lv" || requested === "en" || requested === "ru" ? requested
    : profile === "lv" || profile === "en" || profile === "ru" ? profile : "lv";
}
