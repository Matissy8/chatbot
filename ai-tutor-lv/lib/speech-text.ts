export function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/[*_~>|]/g, " ")
    .replace(/([^.!?…:;\s])[ \t]*\r?\n+[ \t]*/g, "$1. ")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitCloudSpeech(text: string, maxLength = 4000): string[] {
  const chunks: string[] = [];
  let remaining = text.trim();
  while (remaining.length > maxLength) {
    const boundary = remaining.lastIndexOf(" ", maxLength);
    let cut = boundary > maxLength / 2 ? boundary : maxLength;
    // Never split a surrogate pair if a line has no word separator.
    const last = remaining.charCodeAt(cut - 1);
    if (last >= 0xD800 && last <= 0xDBFF) cut -= 1;
    chunks.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

export function getMessageSpeechText(root: HTMLElement | null, selection: Selection | null, fullText: string) {
  if (!selection || selection.isCollapsed || !selection.rangeCount) return fullText;
  if (selection.rangeCount !== 1 || !root) return "";
  const range = selection.getRangeAt(0);
  // A cross-message or unrelated selection must not send anything to a speech provider.
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return "";
  return selection.toString().trim();
}
