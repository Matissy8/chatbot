// Latvian school notation: pm = pamazināts. Keep learner input unchanged.
export function canonicalLatvianIntervalNotation(text: string): string {
  return text.replace(/(?<![\p{L}\p{N}_\/-])sm[ \u00a0]*\.?[ \u00a0]*([457])(?![\p{L}\p{N}_\/-])/giu, "pm$1");
}
