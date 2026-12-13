"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  EarTrainingAudio,
  answerRound,
  compareIntervals,
  createTraining,
  demo,
  freshRound,
  intervals,
  retryRound,
  type Interval,
  type NotePair,
  type Tuning,
} from "@/lib/ear-training";
import { translate, type Language } from "@/lib/i18n";

const choices: Interval[] = [3, 4, 5, 7];

export function EarTraining({ language }: { language: Language }) {
  const tr = (message: string) => translate(language, message);
  const [exercises, setExercises] = useState<ReturnType<typeof createTraining>>([]);
  const [index, setIndex] = useState(0);
  const [round, setRound] = useState(freshRound);
  const [score, setScore] = useState(0);
  const [tuning, setTuning] = useState<Tuning>(440);
  const [heard, setHeard] = useState(false);
  const [compared, setCompared] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<EarTrainingAudio | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);

  useEffect(() => () => {
    audioRef.current?.dispose();
    audioRef.current = null;
  }, []);

  const exercise = exercises[index];
  const practicing = exercises.length === 0;
  const finished = !practicing && !exercise;
  const incorrect = round.outcome?.correct === false ? round.outcome : null;

  function stopAudio() {
    audioRef.current?.stop();
    setPlaying(false);
    setAudioError(false);
  }

  async function play(pairs: readonly [NotePair, ...NotePair[]], onComplete: () => void) {
    const audio = audioRef.current ??= new EarTrainingAudio();
    setPlaying(true);
    setAudioError(false);
    try {
      if (await audio.play(pairs, tuning)) {
        setPlaying(false);
        onComplete();
      }
    } catch {
      setPlaying(false);
      setAudioError(true);
    }
  }

  function begin(nextExercises: ReturnType<typeof createTraining>) {
    stopAudio();
    setExercises(nextExercises);
    setIndex(0);
    setScore(0);
    setRound(freshRound);
    setHeard(false);
    setCompared(false);
    headingRef.current?.focus();
  }

  function next() {
    stopAudio();
    if (round.firstCorrect) setScore((previous) => previous + 1);
    setIndex(index + 1);
    setRound(freshRound);
    setHeard(false);
    setCompared(false);
    headingRef.current?.focus();
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <h1 className="text-2xl font-bold tracking-tight">{tr("Dzirdes treniņš")}</h1>
        <p className="text-muted-foreground">{tr("Noklausies divas augšupejošas notis un nosaki intervālu.")}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="ear-training-tuning" className="font-medium">{tr("Skaņojums (A4)")}</label>
          <select
            id="ear-training-tuning"
            className="min-h-10 rounded-md border border-input bg-background px-2 focus-visible:outline-2 focus-visible:outline-ring"
            value={tuning}
            onChange={(event) => {
              stopAudio();
              setTuning(event.currentTarget.value === "442" ? 442 : 440);
              setHeard(false);
              setCompared(false);
            }}
          >
            <option value="440">440 Hz</option>
            <option value="442">442 Hz</option>
          </select>
        </div>

        <h2 tabIndex={-1} ref={headingRef} className="text-lg font-semibold">
          {practicing ? tr("Izmēģinājums bez vērtējuma") : finished
            ? tr("Treniņš pabeigts")
            : tr("Uzdevums {current} no {total}").replace("{current}", String(index + 1)).replace("{total}", String(exercises.length))}
        </h2>

        {finished ? (
          <>
            <p>{tr("Pareizi ar pirmo mēģinājumu: {score} no {total}").replace("{score}", String(score)).replace("{total}", String(exercises.length))}</p>
            <Button type="button" onClick={() => begin([])}>{tr("Trenēties vēlreiz")}</Button>
          </>
        ) : (
          <>
            <Button
              ref={playRef}
              type="button"
              variant="secondary"
              onClick={() => void play([exercise?.notes ?? demo], () => setHeard(true))}
            >
              <Play aria-hidden="true" />
              {tr(heard || playing ? "Atskaņot vēlreiz" : "Atskaņot intervālu")}
            </Button>

            {practicing && (
              <div className="space-y-3">
                <p role="status">{heard ? tr("Piemērā skanēja liela terca.") : tr("Vispirms noklausies piemēru.")}</p>
                <Button type="button" disabled={!heard || playing} onClick={() => begin(createTraining())}>{tr("Sākt treniņu")}</Button>
              </div>
            )}

            {exercise && (
              <>
                <fieldset disabled={!heard || playing || Boolean(round.outcome)} className="space-y-2">
                  <legend className="font-medium">{tr("Kāds intervāls skanēja?")}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {choices.map((choice) => (
                      <Button
                        key={choice}
                        type="button"
                        disabled={!heard || playing || Boolean(round.outcome)}
                        variant="outline"
                        className="min-h-10"
                        onClick={() => {
                          stopAudio();
                          setRound((previous) => answerRound(previous, exercise.interval, choice));
                          playRef.current?.focus();
                        }}
                      >
                        {tr(intervals[choice])}
                      </Button>
                    ))}
                  </div>
                </fieldset>

                <div role="status">
                  {round.outcome?.correct && <p>{tr("Pareizi!")} {tr(intervals[exercise.interval])}.</p>}
                  {incorrect && <p>{tr("Noklausies savu izvēli un pēc tam pareizo intervālu. Abi sākas ar vienu un to pašu noti.")}</p>}
                </div>

                {incorrect && (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" onClick={() => void play(compareIntervals(exercise, incorrect.selected), () => setCompared(true))}>{tr("Atskaņot salīdzinājumu")}</Button>
                    <Button
                      type="button"
                      disabled={!compared || playing}
                      onClick={() => {
                        stopAudio();
                        setRound(retryRound);
                        setCompared(false);
                        setHeard(false);
                        playRef.current?.focus();
                      }}
                    >
                      {tr("Mēģināt vēlreiz")}
                    </Button>
                  </div>
                )}

                {round.outcome?.correct && (
                  <Button type="button" onClick={next}>
                    {tr(index + 1 === exercises.length ? "Skatīt rezultātu" : "Nākamais uzdevums")}
                  </Button>
                )}
              </>
            )}
          </>
        )}
        {audioError && <p role="alert" className="text-destructive">{tr("Neizdevās atskaņot skaņu. Mēģini atskaņot vēlreiz.")}</p>}
      </CardContent>
    </Card>
  );
}
