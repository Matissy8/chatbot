"use client";

import { useEffect, useRef, useState } from "react";
import { useAppSession } from "@/components/providers/app-provider";
import { translate } from "@/lib/i18n";
import { ArrowRight, AudioLines, Check, RotateCcw, Volume2, X } from "lucide-react";
import styles from "./IntervalDemo.module.css";

const round = [
  { from: 60, to: 64, answer: "Liela terca", choices: ["Maza terca", "Liela terca", "Tīra kvarta"], detail: "No do līdz mi ir četri pustoņi." },
  { from: 62, to: 65, answer: "Maza terca", choices: ["Tīra kvarta", "Liela terca", "Maza terca"], detail: "No re līdz fa ir trīs pustoņi." },
  { from: 65, to: 70, answer: "Tīra kvarta", choices: ["Tīra kvarta", "Tīra kvinta", "Liela terca"], detail: "No fa līdz si bemolam ir pieci pustoņi." },
] as const;

const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

export function IntervalDemo() {
  const { language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [played, setPlayed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState(false);
  const liveContext = useRef<AudioContext | null>(null);
  const liveClip = useRef<AbortController | null>(null);
  const focusAfterStep = useRef(false);
  const playButton = useRef<HTMLButtonElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const current = round[index];

  useEffect(() => () => {
    liveClip.current?.abort();
  }, []);

  useEffect(() => {
    if (!focusAfterStep.current) return;
    focusAfterStep.current = false;
    if (complete) resultHeading.current?.focus();
    else playButton.current?.focus();
  }, [index, complete]);

  async function play() {
    if (liveClip.current) return;
    const controller = new AbortController();
    liveClip.current = controller;
    setPlaying(true);
    setError(false);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let detachAbort: (() => void) | undefined;

    try {
      const audio = new AudioContext();
      liveContext.current = audio;
      const clips = new Promise<void>((resolve, reject) => {
        timer = setTimeout(() => reject(new Error("Audio timed out")), 3200);
        const abort = () => reject(new Error("Audio stopped"));
        controller.signal.addEventListener("abort", abort, { once: true });
        detachAbort = () => controller.signal.removeEventListener("abort", abort);
        void audio.resume().then(() => {
          if (controller.signal.aborted || audio.state !== "running") throw Error("Audio is not available");
          const start = audio.currentTime + 0.045;
          [current.from, current.to].forEach((note, position) => {
            const at = start + position * 0.54;
            const tone = audio.createOscillator();
            const gain = audio.createGain();
            tone.type = "sine";
            tone.frequency.value = midiToHz(note);
            gain.gain.setValueAtTime(0.001, at);
            gain.gain.exponentialRampToValueAtTime(0.18, at + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.001, at + 0.46);
            tone.connect(gain).connect(audio.destination);
            if (position === 1) tone.onended = () => resolve();
            tone.start(at);
            tone.stop(at + 0.46);
          });
        }).catch(reject);
      });
      await clips;
      if (!controller.signal.aborted) setPlayed(true);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      clearTimeout(timer);
      detachAbort?.();
      const audio = liveContext.current;
      if (audio && audio.state !== "closed") void audio.close().catch(() => undefined);
      liveContext.current = null;
      liveClip.current = null;
      if (!controller.signal.aborted) setPlaying(false);
    }
  }

  function choose(choice: string) {
    if (!played || playing || picked) return;
    setPicked(choice);
    if (choice === current.answer) setScore((value) => value + 1);
  }

  function advance() {
    if (!picked || playing) return;
    focusAfterStep.current = true;
    if (index === round.length - 1) {
      setComplete(true);
      return;
    }
    setPicked(null);
    setPlayed(false);
    setError(false);
    setIndex((value) => value + 1);
  }

  function reset() {
    focusAfterStep.current = true;
    setIndex(0);
    setPicked(null);
    setScore(0);
    setPlayed(false);
    setError(false);
    setComplete(false);
  }

  return (
    <section id="izmegini" tabIndex={-1} aria-labelledby="demo-heading" className={styles.demo}>
      <div className={styles.top}>
        <p><AudioLines size={17} aria-hidden="true" />{tr("Dzirdes treniņš")}</p>
        <span>{tr("Bez konta").toLocaleUpperCase(language)}</span>
      </div>
      <ol aria-label={tr("Raunda progress")} className={styles.progress}>
        {round.map((item, position) => (
          <li key={item.answer} data-done={complete || position < index} aria-current={!complete && position === index ? "step" : undefined}>
            <span className="sr-only">{tr("Uzdevums {n}").replace("{n}", String(position+1))}</span>
          </li>
        ))}
      </ol>
      <p className={styles.counter}>{complete ? tr("Raunds pabeigts") : tr("Uzdevums {n} no {total}").replace("{n}", String(index+1)).replace("{total}", String(round.length))}</p>
      {complete ? (
        <div className={styles.result}>
          <h2 id="demo-heading" ref={resultHeading} tabIndex={-1}>{tr("{score} no {total} pareizi").replace("{score}",String(score)).replace("{total}",String(round.length))}</h2>
          <p>{tr(score === round.length ? "Visi trīs intervāli atpazīti." : "Pamēģini vēlreiz un salīdzini, cik plats šķiet katrs intervāls.")}</p>
          <button type="button" className={styles.play} onClick={reset}><RotateCcw size={17} aria-hidden="true" />{tr("Sākt vēlreiz")}</button>
        </div>
      ) : (
        <>
          <h2 id="demo-heading">{tr("Kāds intervāls skan?")}</h2>
          <p className={styles.instructions}>{tr("Noklausies divas notis un izvēlies atbildi.")}</p>
          <button ref={playButton} type="button" onClick={() => void play()} aria-disabled={playing} className={styles.play}>
            <Volume2 size={18} aria-hidden="true" />
            {tr(playing ? "Atskaņo…" : played ? "Noklausies vēlreiz" : "Atskaņo notis")}
          </button>
          <div className={styles.choices} role="group" aria-label={tr("Atbildes")}>
            {current.choices.map((choice) => {
              const correct = picked && choice === current.answer;
              const wrong = picked === choice && !correct;
              return (
                <button key={choice} type="button" disabled={!played} aria-disabled={playing || Boolean(picked)} aria-pressed={picked === choice} data-correct={Boolean(correct)} data-wrong={wrong} onClick={() => choose(choice)}>
                  {tr(choice)}
                  {correct && <Check size={17} aria-hidden="true" />}
                  {wrong && <X size={17} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          <p className={styles.feedback} role="status">
            {error ? tr("Skaņu neizdevās atskaņot. Mēģini vēlreiz.") : picked ? `${picked === current.answer ? tr("Pareizi!") : tr("Pareizā atbilde: {answer}.").replace("{answer}", tr(current.answer))} ${tr(current.detail)}` : tr(played ? "Izvēlies, kuru intervālu dzirdēji." : "Vispirms noklausies skaņas.")}
          </p>
          {picked && <button type="button" className={styles.next} disabled={playing} onClick={advance}>{tr(index === round.length - 1 ? "Skatīt rezultātu" : "Tālāk")} <ArrowRight size={17} aria-hidden="true" /></button>}
        </>
      )}
    </section>
  );
}
