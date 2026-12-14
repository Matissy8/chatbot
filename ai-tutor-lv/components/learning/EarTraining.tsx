"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  EarTrainingAudio,
  answerRound,
  choicesByLevel,
  compareIntervals,
  createTraining,
  demo,
  finishRound,
  freshRound,
  intervals,
  retryRound,
  scoreTraining,
  type EarTrainingLevel,
  type NotePair,
  type RoundResult,
  type Tuning,
} from "@/lib/ear-training";
import { translate, type Language } from "@/lib/i18n";

const reviewCopy = {
  lv: {
    difficulty: "Grūtības pakāpe", easy: "Viegla", hard: "Grūta",
    easyDescription: "8 uzdevumi. Abas notis vienmēr skan augšupejoši. Atšķir tercas, tīru kvartu un tīru kvintu.",
    hardDescription: "14 uzdevumi. Notis skan augšupejoši vai lejupejoši. Atšķir, piemēram, mazu un lielu sekundu vai sekstu.",
    next: "Tālāk", recorded: "Atbildēti uzdevumi", incorrect: "Nepareizi ar pirmo mēģinājumu",
    corrected: "Izlaboti pēc atkārtojuma", fixed: "Izlabots atkārtojumā", review: "Apskatīt atbildes",
    first: "Tava pirmā atbilde", expected: "Pareizā atbilde",
    retryHint: "Nepareizi. Vari noklausīties salīdzinājumu, mēģināt vēlreiz vai iet tālāk.",
  },
  en: {
    difficulty: "Difficulty", easy: "Easy", hard: "Hard",
    easyDescription: "8 exercises with ascending notes. Identify thirds, the perfect fourth and the perfect fifth.",
    hardDescription: "14 exercises with ascending or descending notes. Tell apart intervals such as minor and major seconds or sixths.",
    next: "Next", recorded: "Exercises answered", incorrect: "Incorrect on the first attempt",
    corrected: "Corrected on retry", fixed: "Corrected on retry", review: "Review answers",
    first: "Your first answer", expected: "Correct answer",
    retryHint: "Not quite. Listen to the comparison, try again or go to the next exercise.",
  },
  ru: {
    difficulty: "Уровень сложности", easy: "Лёгкий", hard: "Сложный",
    easyDescription: "8 заданий с восходящими звуками. Определи терции, чистую кварту и чистую квинту.",
    hardDescription: "14 заданий с восходящими или нисходящими звуками. Различай, например, малые и большие секунды или сексты.",
    next: "Далее", recorded: "Задания с ответом", incorrect: "Неправильно с первой попытки",
    corrected: "Исправлено при повторе", fixed: "Исправлено со следующей попытки", review: "Посмотреть ответы",
    first: "Твой первый ответ", expected: "Правильный ответ",
    retryHint: "Неверно. Можно послушать сравнение, попробовать ещё раз или продолжить.",
  },
} satisfies Record<Language, Record<string, string>>;

export function EarTraining({ language }: { language: Language }) {
  const tr = (message: string) => translate(language, message);
  const labels = reviewCopy[language];
  const [level, setLevel] = useState<EarTrainingLevel>("easy");
  const [exercises, setExercises] = useState<ReturnType<typeof createTraining>>([]);
  const [results, setResults] = useState<RoundResult[]>([]);
  const index = results.length;
  const [round, setRound] = useState(freshRound);
  const [tuning, setTuning] = useState<Tuning>(440);
  const [heard, setHeard] = useState(false);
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
  const answered = round.firstSelected !== null;
  const choices = choicesByLevel[level];

  function stopAudio() {
    audioRef.current?.stop();
    setPlaying(false);
    setAudioError(false);
  }

  async function play(pairs: readonly [NotePair, ...NotePair[]], onComplete?: () => void) {
    const audio = audioRef.current ??= new EarTrainingAudio();
    setPlaying(true);
    setAudioError(false);
    try {
      if (await audio.play(pairs, tuning)) {
        setPlaying(false);
        onComplete?.();
      }
    } catch {
      setPlaying(false);
      setAudioError(true);
    }
  }

  function begin(nextExercises: ReturnType<typeof createTraining>) {
    stopAudio();
    setExercises(nextExercises);
    setResults([]);
    setRound(freshRound);
    setHeard(false);
    headingRef.current?.focus();
  }

  function next() {
    if (!exercise) return;
    const result = finishRound(round, exercise.interval);
    if (!result) return;
    stopAudio();
    setResults((previous) => previous.length === index ? [...previous, result] : previous);
    setRound(freshRound);
    setHeard(false);
    headingRef.current?.focus();
  }

  const score = scoreTraining(results);

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <h1 className="text-2xl font-bold tracking-tight">{tr("Dzirdes treniņš")}</h1>
        <p className="text-muted-foreground">{labels[level === "hard" ? "hardDescription" : "easyDescription"]}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {practicing && (
          <fieldset className="space-y-2">
            <legend className="font-medium">{labels.difficulty}</legend>
            <div className="flex flex-wrap gap-2">
              {(["easy", "hard"] as const).map((value) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 has-checked:border-primary has-checked:bg-primary/10">
                  <input type="radio" name="ear-training-level" checked={level === value} onChange={() => setLevel(value)} className="accent-primary focus-visible:ring-2 focus-visible:ring-ring" />
                  {labels[value]}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="ear-training-tuning" className="font-medium">{tr("Skaņojums (A4)")}</label>
          <select
            id="ear-training-tuning"
            className="min-h-11 rounded-md border border-input bg-background px-2 focus-visible:outline-2 focus-visible:outline-ring"
            value={tuning}
            onChange={(event) => {
              stopAudio();
              setTuning(event.currentTarget.value === "442" ? 442 : 440);
              setHeard(false);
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
        {!practicing && (
          <p role="status" className="text-sm text-muted-foreground">
            {labels.recorded}: {results.length + (answered ? 1 : 0)} / {exercises.length}
          </p>
        )}

        {finished ? (
          <>
            <div className="space-y-1">
              <p className="font-semibold">{tr("Pareizi ar pirmo mēģinājumu: {score} no {total}").replace("{score}", String(score.firstCorrect)).replace("{total}", String(exercises.length))}</p>
              <p>{labels.incorrect}: {score.firstIncorrect}</p>
              {score.corrected > 0 && <p>{labels.corrected}: {score.corrected}</p>}
            </div>
            <details className="rounded-xl border border-border p-3">
              <summary className="cursor-pointer rounded text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring">{labels.review}</summary>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
                {results.map(({ firstSelected, expected, corrected }, i) => (
                  <li key={i}>
                    {labels.first}: <strong>{tr(intervals[firstSelected])}</strong>.
                    {" "}{labels.expected}: <strong>{tr(intervals[expected])}</strong>.
                    {corrected && <span className="block text-xs text-muted-foreground">{labels.fixed}</span>}
                  </li>
                ))}
              </ol>
            </details>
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
                <Button type="button" disabled={!heard || playing} onClick={() => begin(createTraining(Math.random, level))}>{tr("Sākt treniņu")}</Button>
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
                        className="min-h-11"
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
                  {incorrect && <p>{labels.retryHint}</p>}
                </div>

                {incorrect && (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" onClick={() => void play(compareIntervals(exercise, incorrect.selected))}>{tr("Atskaņot salīdzinājumu")}</Button>
                    <Button
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setRound(retryRound);
                        setHeard(false);
                        playRef.current?.focus();
                      }}
                    >
                      {tr("Mēģināt vēlreiz")}
                    </Button>
                  </div>
                )}

                {answered && (
                  <Button type="button" onClick={next} className="min-h-11">
                    {index + 1 === exercises.length ? tr("Skatīt rezultātu") : labels.next}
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
