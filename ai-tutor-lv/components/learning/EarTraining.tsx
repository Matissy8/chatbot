"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  EarTrainingAudio,
  answerRound,
  finishRound,
  freshRound,
  intervals,
  retryRound,
  scoreTraining,
  type EarAnswer,
  type RoundResult,
  type Tuning,
} from "@/lib/ear-training";
import {
  earDemo, exerciseAnswer, exerciseAudio, makeEarTraining, makeMistakeTraining, missedEarExercises, trainingOptions,
  type ChordQuality, type EarExercise, type EarSettings, type TonalKey,
} from "@/lib/ear-training-modes";
import { translate, type Language } from "@/lib/i18n";

const reviewCopy = {
  lv: {
    difficulty: "Grūtības pakāpe", easy: "Viegla", hard: "Grūta",
    subject: "Uzdevuma veids", intervals: "Intervāli", chords: "Akordi",
    context: "Skaņkārtas orientieris", tonal: "Tonalitātē", free: "Bez tonalitātes",
    tonalHelp: "Vispirms skan kadence, pēc tam intervāls vai akords.",
    freeHelp: "Uzreiz skan intervāls vai akords, bez iepriekšējas kadences.",
    easyChords: "8 uzdevumi. Akordi skan pamatstāvoklī.",
    hardChords: "14 uzdevumi. Ir vairāk akordu veidu, un tie var skanēt apvērsumos.",
    playChord: "Atskaņot akordu", whichChord: "Kāds akords skanēja?", example: "Piemēra atbilde:",
    key: "Tonalitāte",
    easyDescription: "8 uzdevumi. Abas notis vienmēr skan augšupejoši. Atšķir tercas, tīru kvartu un tīru kvintu.",
    hardDescription: "14 uzdevumi. Notis skan augšupejoši vai lejupejoši. Atšķir, piemēram, mazu un lielu sekundu vai sekstu.",
    next: "Tālāk", recorded: "Atbildēti uzdevumi", incorrect: "Nepareizi ar pirmo mēģinājumu",
    corrected: "Izlaboti pēc atkārtojuma", fixed: "Izlabots atkārtojumā", review: "Apskatīt atbildes",
    first: "Tava pirmā atbilde", expected: "Pareizā atbilde",
    reviewRound: "Kļūdu raunds", reviewHelp: "Jauni piemēri tiem intervāliem vai akordiem, kurus neatpazini ar pirmo mēģinājumu.",
    retryMissed: "Atkārto {count} kļūdas", oneMistake: "Atkārto 1 kļūdu", backToResults: "Atpakaļ pie sākotnējā rezultāta", originalScore: "Sākotnējais rezultāts", newRound: "Sākt jaunu treniņu",
    compareHint: "Vispirms skan tava pirmā atbilde, pēc tam pareizā.",
    replayOne: "Noklausīties {number}. uzdevumu", compareOne: "Salīdzināt {number}. uzdevuma atbildes",
    retryHint: "Nepareizi. Vari noklausīties salīdzinājumu, mēģināt vēlreiz vai iet tālāk.",
  },
  en: {
    difficulty: "Difficulty", easy: "Easy", hard: "Hard",
    subject: "Exercise type", intervals: "Intervals", chords: "Chords",
    context: "Tonal reference", tonal: "In a key", free: "Without a key",
    tonalHelp: "Hear a cadence first, then the interval or chord.",
    freeHelp: "Hear the interval or chord immediately, without a cadence.",
    easyChords: "8 exercises. All chords are in root position.",
    hardChords: "14 exercises. More chord types, including inversions.",
    playChord: "Play the chord", whichChord: "Which chord did you hear?", example: "Example answer:",
    key: "Key",
    easyDescription: "8 exercises with ascending notes. Identify thirds, the perfect fourth and the perfect fifth.",
    hardDescription: "14 exercises with ascending or descending notes. Tell apart intervals such as minor and major seconds or sixths.",
    next: "Next", recorded: "Exercises answered", incorrect: "Incorrect on the first attempt",
    corrected: "Corrected on retry", fixed: "Corrected on retry", review: "Review answers",
    first: "Your first answer", expected: "Correct answer",
    reviewRound: "Mistake review", reviewHelp: "New sounds based on the intervals or chords you missed on the first attempt.",
    retryMissed: "Practise {count} mistakes", oneMistake: "Practise 1 mistake", backToResults: "Back to the original results", originalScore: "Original score", newRound: "Start a new session",
    compareHint: "Hear your first answer, then the correct answer.",
    replayOne: "Replay exercise {number}", compareOne: "Compare answers for exercise {number}",
    retryHint: "Not quite. Listen to the comparison, try again or go to the next exercise.",
  },
  ru: {
    difficulty: "Уровень сложности", easy: "Лёгкий", hard: "Сложный",
    subject: "Вид задания", intervals: "Интервалы", chords: "Аккорды",
    context: "Тональность", tonal: "В тональности", free: "Без тональности",
    tonalHelp: "Сначала звучит каденция, затем интервал или аккорд.",
    freeHelp: "Интервал или аккорд звучит сразу, без каденции.",
    easyChords: "8 заданий. Аккорды в основном виде.",
    hardChords: "14 заданий. Больше видов аккордов, в том числе в обращениях.",
    playChord: "Воспроизвести аккорд", whichChord: "Какой аккорд прозвучал?", example: "Ответ в примере:",
    key: "Тональность",
    easyDescription: "8 заданий с восходящими звуками. Определи терции, чистую кварту и чистую квинту.",
    hardDescription: "14 заданий с восходящими или нисходящими звуками. Различай, например, малые и большие секунды или сексты.",
    next: "Далее", recorded: "Задания с ответом", incorrect: "Неправильно с первой попытки",
    corrected: "Исправлено при повторе", fixed: "Исправлено со следующей попытки", review: "Посмотреть ответы",
    first: "Твой первый ответ", expected: "Правильный ответ",
    reviewRound: "Работа над ошибками", reviewHelp: "Новые примеры интервалов или аккордов, в которых первый ответ был неверным.",
    retryMissed: "Повторить {count} ошибки", oneMistake: "Повторить 1 ошибку", backToResults: "К исходному результату", originalScore: "Исходный результат", newRound: "Начать новую тренировку",
    compareHint: "Сначала звучит твой первый ответ, затем правильный.",
    replayOne: "Прослушать задание {number}", compareOne: "Сравнить ответы задания {number}",
    retryHint: "Неверно. Можно послушать сравнение, попробовать ещё раз или продолжить.",
  },
} satisfies Record<Language, Record<string, string>>;

const chordLabels = {
  lv: { major: "Mažora trijskanis", minor: "Minora trijskanis", diminished: "Pamazināts trijskanis",
    augmented: "Palielināts trijskanis", dominant7: "Mažora trijskanis + maza septīma",
    major7: "Mažora trijskanis + liela septīma", minor7: "Minora trijskanis + maza septīma" },
  en: { major: "Major triad", minor: "Minor triad", diminished: "Diminished triad",
    augmented: "Augmented triad", dominant7: "Dominant seventh", major7: "Major seventh", minor7: "Minor seventh" },
  ru: { major: "Мажорное трезвучие", minor: "Минорное трезвучие", diminished: "Уменьшённое трезвучие",
    augmented: "Увеличенное трезвучие", dominant7: "Мажорное трезвучие + малая септима",
    major7: "Мажорное трезвучие + большая септима", minor7: "Минорное трезвучие + малая септима" },
} satisfies Record<Language, Record<ChordQuality, string>>;

const tonalDominant = { lv: "Dominantseptakords (D7)", en: "Dominant seventh (V7)", ru: "Доминантсептаккорд (D7)" };
const settingsKeys = [ ["subject", ["intervals", "chords"]], ["context", ["free", "tonal"]], ["level", ["easy", "hard"]] ] as const;

export function EarTraining({ language }: { language: Language }) {
  const tr = (message: string) => translate(language, message);
  const labels = reviewCopy[language];
  const [settings, setSettings] = useState<EarSettings>({ subject: "intervals", context: "free", level: "easy" });
  const { level, subject, context } = settings;
  const [exercises, setExercises] = useState<EarExercise[]>([]);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [original, setOriginal] = useState<{ exercises: EarExercise[]; results: RoundResult[] } | null>(null);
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
  const choices = trainingOptions(settings);
  const target = exercise ?? earDemo(settings);
  const keyName = (key: TonalKey) => language === "en" ? key.english : language === "ru" ? key.russian : key.name;
  const answerText = (answer: EarAnswer) => typeof answer === "number" ? tr(intervals[answer])
    : answer === "dominant7" && context === "tonal" ? tonalDominant[language] : chordLabels[language][answer];

  function stopAudio() {
    audioRef.current?.stop();
    setPlaying(false);
    setAudioError(false);
  }

  async function play(task: EarExercise, onComplete?: () => void, comparison?: EarAnswer) {
    const audio = audioRef.current ??= new EarTrainingAudio();
    setPlaying(true);
    setAudioError(false);
    try {
      if (await audio.play(exerciseAudio(task, comparison), tuning)) {
        setPlaying(false);
        onComplete?.();
      }
    } catch {
      setPlaying(false);
      setAudioError(true);
    }
  }

  function begin(nextExercises: EarExercise[], originalRound: typeof original = null) {
    stopAudio();
    setOriginal(originalRound);
    setExercises(nextExercises);
    setResults([]);
    setRound(freshRound);
    setHeard(false);
    headingRef.current?.focus();
  }

  function backToOriginal() {
    if (!original) return;
    begin(original.exercises);
    setResults(original.results);
  }

  function next() {
    if (!exercise) return;
    const result = finishRound(round, exerciseAnswer(exercise));
    if (!result) return;
    stopAudio();
    setResults((previous) => previous.length === index ? [...previous, result] : previous);
    setRound(freshRound);
    setHeard(false);
    headingRef.current?.focus();
  }

  const score = scoreTraining(results);
  const missed = finished ? missedEarExercises(exercises, results) : [];
  const review = finished && !original ? makeMistakeTraining(exercises, results, () => 0) : [];
  const formattedOriginal = original && `${labels.originalScore}: ${scoreTraining(original.results).firstCorrect} / ${original.exercises.length}`;

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <h1 className="text-2xl font-bold tracking-tight">{tr("Dzirdes treniņš")}</h1>
        <p className="text-muted-foreground">{original ? labels.reviewHelp : subject === "chords" ? labels[level === "hard" ? "hardChords" : "easyChords"] : labels[level === "hard" ? "hardDescription" : "easyDescription"]}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {practicing ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {settingsKeys.map(([name, values]) => (
              <fieldset key={name} className="min-w-0 space-y-2">
                <legend className="font-medium">{labels[name === "level" ? "difficulty" : name]}</legend>
                <div className="flex flex-wrap gap-2">
                  {values.map((value) => (
                    <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-input px-3 has-checked:border-primary has-checked:bg-primary/10">
                      <input type="radio" name={`ear-training-${name}`} checked={settings[name] === value} onChange={() => {
                        stopAudio();
                        setHeard(false);
                        setSettings((current) => ({ ...current, [name]: value }));
                      }} className="accent-primary focus-visible:ring-2 focus-visible:ring-ring" />
                      {labels[value]}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        ) : <p className="text-sm font-medium">{labels[subject]} · {labels[context]} · {labels[level]}</p>}
        {original && <p className="text-sm font-medium">{labels.reviewRound} · {formattedOriginal}</p>}
        {!finished && (
          <p className="text-sm text-muted-foreground">
            {labels[context === "tonal" ? "tonalHelp" : "freeHelp"]}
            {target.key && <> <span className="font-medium">{labels.key}: {keyName(target.key)}.</span></>}
          </p>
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
              {missed.length > 0 && <p className="mt-2 text-sm text-muted-foreground">{labels.compareHint}</p>}
              <ol className="mt-2 list-decimal space-y-3 pl-5 text-sm">
                {results.map(({ firstSelected, expected, corrected }, i) => {
                  const comparison = firstSelected !== expected ? firstSelected : undefined;
                  const task = exercises[i];
                  return (
                    <li key={i}>
                      {labels.first}: <strong>{answerText(firstSelected)}</strong>.
                      {" "}{labels.expected}: <strong>{answerText(expected)}</strong>.
                      {corrected && <span className="block text-xs text-muted-foreground">{labels.fixed}</span>}
                      <div>
                        <Button type="button" variant="outline" size="sm" className="mt-1 min-h-11 max-w-full whitespace-normal text-left" disabled={playing}
                          onClick={() => void play(task, undefined, comparison)}>
                          <Play aria-hidden="true" />
                          {(comparison === undefined ? labels.replayOne : labels.compareOne).replace("{number}", String(i + 1))}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </details>
            <div className="flex flex-wrap gap-2">
              {review.length > 0 && (
                <Button type="button" className="min-h-11" onClick={() => begin(review, { exercises, results })}>
                  {review.length === 1 ? labels.oneMistake : labels.retryMissed.replace("{count}", String(review.length))}
                </Button>
              )}
              <Button type="button" className="min-h-11" variant={review.length || original ? "outline" : "default"} onClick={() => begin([])}>
                {labels.newRound}
              </Button>
            </div>
          </>
        ) : (
          <>
            <Button
              ref={playRef}
              type="button"
              variant="secondary"
              onClick={() => void play(target, () => setHeard(true))}
            >
              <Play aria-hidden="true" />
              {heard || playing ? tr("Atskaņot vēlreiz") : subject === "chords" ? labels.playChord : tr("Atskaņot intervālu")}
            </Button>

            {practicing && (
              <div className="space-y-3">
                <p role="status">{heard ? `${labels.example} ${answerText(exerciseAnswer(target))}.` : tr("Vispirms noklausies piemēru.")}</p>
                <Button type="button" disabled={!heard || playing} onClick={() => begin(makeEarTraining(settings))}>{tr("Sākt treniņu")}</Button>
              </div>
            )}

            {exercise && (
              <>
                <fieldset disabled={!heard || playing || Boolean(round.outcome)} className="space-y-2">
                  <legend className="font-medium">{subject === "chords" ? labels.whichChord : tr("Kāds intervāls skanēja?")}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {choices.map((choice) => (
                      <Button
                        key={choice}
                        type="button"
                        disabled={!heard || playing || Boolean(round.outcome)}
                        variant="outline"
                        className="min-h-11 whitespace-normal"
                        onClick={() => {
                          stopAudio();
                          setRound((previous) => answerRound(previous, exerciseAnswer(exercise), choice));
                          playRef.current?.focus();
                        }}
                      >
                        {answerText(choice)}
                      </Button>
                    ))}
                  </div>
                </fieldset>

                <div role="status">
                  {round.outcome?.correct && <p>{tr("Pareizi!")} {answerText(exerciseAnswer(exercise))}.</p>}
                  {incorrect && <p>{labels.retryHint}</p>}
                </div>

                {incorrect && (
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="secondary" onClick={() => void play(exercise, undefined, incorrect.selected)}>{tr("Atskaņot salīdzinājumu")}</Button>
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
        {original && <Button type="button" variant="outline" className="min-h-11" onClick={backToOriginal}>{labels.backToResults}</Button>}
        {audioError && <p role="alert" className="text-destructive">{tr("Neizdevās atskaņot skaņu. Mēģini atskaņot vēlreiz.")}</p>}
      </CardContent>
    </Card>
  );
}
