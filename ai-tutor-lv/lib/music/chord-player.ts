let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextConstructor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextConstructor) return null;

  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    sharedAudioContext = new AudioContextConstructor();
  }
  if (sharedAudioContext.state === "suspended") {
    void sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

export interface PlayChordStep {
  midiNotes: number[];
  durationSec?: number;
}

export function playChordSequence(
  steps: PlayChordStep[],
  masterVolume = 1
): void {
  if (masterVolume <= 0 || steps.length === 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const masterGain = ctx.createGain();
  masterGain.gain.value =
    Math.min(2, Math.max(0, masterVolume)) * 0.75;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, ctx.currentTime);
  compressor.knee.setValueAtTime(12, ctx.currentTime);
  compressor.ratio.setValueAtTime(6, ctx.currentTime);
  compressor.attack.setValueAtTime(0.005, ctx.currentTime);
  compressor.release.setValueAtTime(0.15, ctx.currentTime);

  masterGain.connect(compressor);
  compressor.connect(ctx.destination);

  let startTime = ctx.currentTime + 0.02;

  for (const step of steps) {
    const duration = step.durationSec ?? 1.1;
    const noteCount = Math.max(1, step.midiNotes.length);
    const perNoteGain = 0.45 / Math.sqrt(noteCount);

    for (const midi of step.midiNotes) {
      const frequency = midiToFrequency(midi);
      const oscillator = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, startTime);
      overtone.type = "sine";
      overtone.frequency.setValueAtTime(frequency * 2, startTime);
      overtoneGain.gain.setValueAtTime(0.18, startTime);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(perNoteGain, startTime + 0.025);
      noteGain.gain.exponentialRampToValueAtTime(
        perNoteGain * 0.65,
        startTime + duration * 0.6
      );
      noteGain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + duration
      );

      oscillator.connect(noteGain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(noteGain);
      noteGain.connect(masterGain);

      oscillator.start(startTime);
      overtone.start(startTime);
      oscillator.stop(startTime + duration + 0.03);
      overtone.stop(startTime + duration + 0.03);
    }

    startTime += duration * 0.92;
  }
}
