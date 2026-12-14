"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";

const answer = "Liela terca";
const choices = ["Maza terca", answer, "Tīra kvarta"];

export function IntervalDemo() {
  const [picked, setPicked] = useState<string | null>(null);
  const [played, setPlayed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  async function play() {
    setPlaying(true);
    setError(false);
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      await context.resume();
      const audio = context;
      const start = audio.currentTime + 0.045;
      await new Promise<void>((resolve) => {
        [261.625565, 329.627557].forEach((frequency, index) => {
          const at = start + index * 0.54;
          const tone = audio.createOscillator();
          const gain = audio.createGain();
          tone.type = "sine";
          tone.frequency.value = frequency;
          gain.gain.setValueAtTime(0.001, at);
          gain.gain.exponentialRampToValueAtTime(0.18, at + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.001, at + 0.46);
          tone.connect(gain).connect(audio.destination);
          if (index === 1) tone.onended = () => resolve();
          tone.start(at);
          tone.stop(at + 0.46);
        });
      });
      setPlayed(true);
    } catch {
      setError(true);
    } finally {
      if (context && context.state !== "closed") void context.close().catch(() => undefined);
      setPlaying(false);
    }
  }

  return (
    <section id="izmegini" tabIndex={-1} aria-labelledby="demo-heading" className="scroll-mt-5 rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-7">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-primary">Parauguzdevums · bez konta</p>
      <h2 id="demo-heading" className="text-xl font-semibold">Kāds intervāls skan?</h2>
      <p className="mb-4 mt-2 text-sm text-muted-foreground">Noklausies abas notis pēc kārtas un izvēlies atbildi.</p>
      <button type="button" onClick={() => void play()} disabled={playing} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60">
        <Volume2 className="size-4" aria-hidden="true" />
        {playing ? "Atskaņo…" : played ? "Noklausies vēlreiz" : "Atskaņo notis"}
      </button>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Atbildes">
        {choices.map((choice) => (
          <button key={choice} type="button" disabled={!played || playing} aria-pressed={picked === choice} onClick={() => setPicked(choice)} className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:text-primary disabled:opacity-60">
            {choice}
          </button>
        ))}
      </div>
      <p className="mt-3 min-h-5 text-sm text-muted-foreground" role="status">
        {error ? "Neizdevās atskaņot. Mēģini vēlreiz." : picked === answer ? "Pareizi! No do līdz mi ir liela terca: četri pustoņi." : picked ? "Vēl ne. Noklausies vēlreiz un salīdzini nošu attālumu." : "Vispirms noklausies skaņas."}
      </p>
    </section>
  );
}
