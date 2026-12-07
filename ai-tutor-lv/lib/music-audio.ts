// Latvian note names: H is the natural si, B is si-flat.
const noteOffsets: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 10,
  H: 11,
};

const syllableNotes: Record<string, string> = {
  do: "C",
  re: "D",
  mi: "E",
  fa: "F",
  sol: "G",
  la: "A",
  si: "H",
};

const noteSequencePattern = /\b((?:Do|Re|Mi|Fa|Sol|La|Si|[A-H](?:#|b)?)(?:\s*[-–—]\s*(?:Do|Re|Mi|Fa|Sol|La|Si|[A-H](?:#|b)?)){2,3})\b/gi;

let audioContext: AudioContext | null = null;

export function findNoteSequences(text: string): string[] {
  return [...new Set([...text.matchAll(noteSequencePattern)].map(([sequence]) => sequence))];
}

function noteFrequency(token: string): number {
  return midiToFrequency(noteTokenToMidi(token));
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export function noteTokenToMidi(token: string): number {
  const trimmed = token.trim();
  const normalized = trimmed.toLowerCase();
  if (normalized in syllableNotes) {
    const noteName = syllableNotes[normalized];
    return 60 + noteOffsets[noteName];
  }

  const match = trimmed.match(/^([A-H])([#b]{1,2})?$/i);
  if (!match) {
    throw new Error(`Nederīga nots: "${token}"`);
  }

  const rawStep = match[1].toUpperCase();
  const accidental = match[2]?.toLowerCase() ?? "";

  // Latvian notation: plain H is natural si, plain B is si bemols.
  if (rawStep === "B" && accidental === "") {
    return 70;
  }
  if (rawStep === "B" && accidental === "b") {
    return 70;
  }

  const step = rawStep === "H" ? "H" : rawStep;
  let offset = 0;
  if (accidental === "#") offset = 1;
  else if (accidental === "##") offset = 2;
  else if (accidental === "b") offset = -1;
  else if (accidental === "bb") offset = -2;

  return 60 + noteOffsets[step] + offset;
}

export function getNoteSequenceSchedule(sequence: string, duration = 0.72) {
  const frequencies = sequence
    .split(/\s*[-–—]\s*/)
    .map(noteFrequency);
  return frequencies.map((frequency, index) => ({
    frequency,
    startTime: index * duration,
    duration,
  }));
}

export async function playNoteSequence(
  sequence: string,
  masterVolume = 1
): Promise<void> {
  if (masterVolume <= 0) return;
  const context = audioContext ?? new AudioContext();
  audioContext = context;
  await context.resume();

  const schedule = getNoteSequenceSchedule(sequence);
  const now = context.currentTime;
  const masterGain = context.createGain();
  masterGain.gain.value =
    Math.min(2, Math.max(0, masterVolume)) * 0.75;
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, context.currentTime);
  compressor.knee.setValueAtTime(12, context.currentTime);
  compressor.ratio.setValueAtTime(6, context.currentTime);
  compressor.attack.setValueAtTime(0.005, context.currentTime);
  compressor.release.setValueAtTime(0.15, context.currentTime);
  masterGain.connect(compressor);
  compressor.connect(context.destination);

  for (const item of schedule) {
    const startTime = now + item.startTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(item.frequency, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + item.duration - 0.04);
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start(startTime);
    oscillator.stop(startTime + item.duration);
  }
}
