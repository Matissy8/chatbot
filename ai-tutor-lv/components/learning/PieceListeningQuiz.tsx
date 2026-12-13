"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Headphones, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Language } from "@/lib/i18n";
import { clipPath, createPieceRound, TOPIC_PIECES, type ListeningMode, type PieceQuestion, type TopicPiece } from "@/lib/topic-listening";

const MODES = ["mixed", "work", "composer", "feature"] as const;
const copy = {
  lv: {
    title: "Atpazīsti skaņdarbu", intro: "Noklausies klavieru fragmentu un izvēlies atbildi. Nekas nav jāraksta.",
    note: "Fragmenti atskaņoti klavieru skanējumā, arī tad, ja oriģināls rakstīts citiem instrumentiem.",
    mode: "Jautājumu veids", kinds: { mixed: "Jaukts", work: "Skaņdarbs", composer: "Komponists", feature: "Ko tu dzirdi?" },
    prompts: { work: "Kurš skaņdarbs skanēja?", composer: "Kas sacerējis šo skaņdarbu?", feature: "Kura iezīme šajā fragmentā ir vislabāk dzirdama?" },
    start: "Sākt klausīšanos", back: "Atpakaļ pie režīmiem", play: "Atskaņot fragmentu", pause: "Pauzēt", repeat: "Atskaņot vēlreiz",
    listenFirst: "Lai atbildētu, vispirms noklausies fragmentu.", playing: "Fragments skan…",
    playingError: "Neizdevās atskaņot fragmentu. Pamēģini vēlreiz; ja skaņas nav, vari šo jautājumu izlaist.",
    skip: "Izlaist fragmentu", correct: "Pareizi!", incorrect: "Pareizā atbilde:", next: "Tālāk", viewResult: "Skatīt rezultātu",
    finished: "Viktorīna pabeigta", result: "Pareizas atbildes", skipped: "Izlaisti", review: "Apskatīt atbildes",
    source: "Partitūra un avots", progress: "Jautājums", other: "Rakstiskais režīms (MI)", audio: "Klausīšanās režīms",
  },
  en: {
    title: "Recognise the piece", intro: "Listen to the piano excerpt, then choose an answer. No typing needed.",
    note: "These are piano renderings, even when the work was written for other instruments.",
    mode: "Question type", kinds: { mixed: "Mixed", work: "Piece", composer: "Composer", feature: "What do you hear?" },
    prompts: { work: "Which piece did you hear?", composer: "Who composed this piece?", feature: "Which feature is clearest in this excerpt?" },
    start: "Start listening", back: "Back to modes", play: "Play excerpt", pause: "Pause", repeat: "Play again",
    listenFirst: "Listen to the excerpt before answering.", playing: "Playing excerpt…",
    playingError: "The excerpt could not play. Try again, or skip this question if audio is unavailable.",
    skip: "Skip excerpt", correct: "Correct!", incorrect: "Correct answer:", next: "Next", viewResult: "See results",
    finished: "Quiz complete", result: "Correct answers", skipped: "Skipped", review: "Review answers",
    source: "Score and source", progress: "Question", other: "Written mode (AI)", audio: "Listening mode",
  },
  ru: {
    title: "Узнай произведение", intro: "Послушай фортепианный отрывок и выбери ответ. Печатать не нужно.",
    note: "Отрывки звучат на фортепиано, даже если оригинал написан для других инструментов.",
    mode: "Тип вопроса", kinds: { mixed: "Смешанный", work: "Произведение", composer: "Композитор", feature: "Что слышно?" },
    prompts: { work: "Какое произведение прозвучало?", composer: "Кто написал это произведение?", feature: "Какая особенность в этом отрывке слышна лучше всего?" },
    start: "Начать слушать", back: "К выбору режима", play: "Прослушать отрывок", pause: "Пауза", repeat: "Прослушать ещё раз",
    listenFirst: "Сначала послушай отрывок.", playing: "Отрывок звучит…",
    playingError: "Не удалось воспроизвести отрывок. Попробуй ещё раз или пропусти вопрос, если звука нет.",
    skip: "Пропустить отрывок", correct: "Правильно!", incorrect: "Правильный ответ:", next: "Далее", viewResult: "Показать результат",
    finished: "Викторина завершена", result: "Правильных ответов", skipped: "Пропущено", review: "Посмотреть ответы",
    source: "Ноты и источник", progress: "Вопрос", other: "Письменный режим (ИИ)", audio: "Режим прослушивания",
  },
} satisfies Record<Language, unknown>;

export function ListeningQuizModeButton({ language, written, onChange }:
  { language: Language; written: boolean; onChange: () => void }) {
  const labels = copy[language];
  return <Button type="button" className="min-h-11" variant="ghost" onClick={onChange}>{written ? labels.audio : labels.other}</Button>;
}

type Attempt = { question: PieceQuestion; chosen: TopicPiece | null };

export function PieceListeningQuiz({ language }: { language: Language }) {
  const labels = copy[language];
  const [mode, setMode] = useState<ListeningMode>("mixed");
  const [questions, setQuestions] = useState<PieceQuestion[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [chosen, setChosen] = useState<TopicPiece | null>(null);
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = attempts.length;
  const question = questions[index];
  const finished = questions.length > 0 && !question;
  const score = attempts.filter((attempt) => attempt.chosen?.id === attempt.question.piece.id).length;

  useEffect(() => {
    const player = audio.current;
    return () => { player?.pause(); };
  }, [question]);

  function clearAudio() {
    audio.current?.pause();
    setPlaying(false); setHeard(false); setLoadError(false);
  }

  function begin(nextMode?: ListeningMode) {
    clearAudio();
    setAttempts([]); setChosen(null);
    setQuestions(nextMode ? createPieceRound(nextMode) : []);
    heading.current?.focus();
  }

  function advance(choice: TopicPiece | null) {
    if (!question || (!choice && !loadError)) return;
    clearAudio();
    setAttempts((current) => current.length === index ? [...current, { question, chosen: choice }] : current);
    setChosen(null);
    heading.current?.focus();
  }

  function play() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) { player.pause(); return; }
    if (player.error) player.load();
    if (player.ended) player.currentTime = 0;
    setLoadError(false);
    void player.play().catch((error: unknown) => {
      if (audio.current !== player || (error instanceof DOMException && error.name === "AbortError")) return;
      setPlaying(false); setLoadError(true);
    });
  }

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl"><Headphones className="size-5 shrink-0" aria-hidden="true" />{labels.title}</CardTitle>
        <CardDescription>{labels.intro}</CardDescription>
      </CardHeader>
      <CardContent className="min-w-0 space-y-4">
        <h2 tabIndex={-1} ref={heading} className="text-base font-semibold">
          {question ? `${labels.progress} ${index + 1} / ${questions.length}` : finished ? labels.finished : labels.mode}
        </h2>
        {!question && !finished && (
          <>
            <fieldset className="grid gap-2 sm:grid-cols-2" aria-label={labels.mode}>
              {MODES.map((kind) => (
                <label key={kind} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border p-3 text-sm has-checked:border-primary has-checked:bg-primary/10">
                  <input type="radio" name="listening-mode" checked={mode === kind} value={kind} onChange={() => setMode(kind)} className="accent-primary" />
                  {labels.kinds[kind]}
                </label>
              ))}
            </fieldset>
            <p className="text-sm text-muted-foreground">{labels.note}</p>
            <Button type="button" className="min-h-11" onClick={() => begin(mode)}>{labels.start}</Button>
          </>
        )}
        {question && (
          <>
            <audio key={question.piece.id} ref={audio} src={clipPath(question.piece)} preload="none"
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              onEnded={() => { setPlaying(false); setHeard(true); }}
              onError={() => { setPlaying(false); setLoadError(true); }} />
            <Button type="button" className="min-h-11 gap-2" variant="secondary" onClick={play}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {playing ? labels.pause : heard ? labels.repeat : labels.play}
            </Button>
            {!heard && !loadError && <p role="status" className="text-sm text-muted-foreground">{playing ? labels.playing : labels.listenFirst}</p>}
            {loadError && <p role="alert" className="text-sm text-destructive">{labels.playingError}</p>}
            <fieldset disabled={!heard || Boolean(chosen) || playing} className="space-y-2.5">
              <legend className="font-medium">{labels.prompts[question.kind]}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {question.choices.map((option) => (
                  <Button key={option.id} type="button" variant="outline" aria-pressed={chosen?.id === option.id}
                    className={`min-h-12 h-auto justify-start whitespace-normal text-left [overflow-wrap:anywhere] ${chosen && question.piece.id === option.id ? "border-emerald-500/60 bg-emerald-500/10 disabled:opacity-100" : chosen?.id === option.id ? "border-destructive/70 disabled:opacity-100" : ""}`}
                    onClick={() => {
                      if (!heard || playing) return;
                      setChosen((current) => current ?? option);
                    }}>
                    {option[question.kind][language]}
                  </Button>
                ))}
              </div>
            </fieldset>
            {chosen && (
              <div role="status" className="space-y-1">
                <p className="font-semibold">{chosen.id === question.piece.id ? labels.correct : `${labels.incorrect} ${question.piece[question.kind][language]}.`}</p>
                <p className="text-sm">{question.piece.explanation[language]}</p>
                <a className="text-sm text-primary underline" href={question.piece.source} target="_blank" rel="noreferrer">{labels.source}</a>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {chosen && <Button type="button" className="min-h-11" onClick={() => advance(chosen)}>{index + 1 === questions.length ? labels.viewResult : labels.next}<ArrowRight aria-hidden="true" /></Button>}
              {!chosen && loadError && <Button type="button" variant="outline" onClick={() => advance(null)}>{labels.skip}</Button>}
              <Button type="button" variant="ghost" className="min-h-11" onClick={() => begin()}>{labels.back}</Button>
            </div>
          </>
        )}
        {finished && (
          <>
            <p className="font-semibold">{labels.result}: {score} / {questions.length}</p>
            {attempts.some(({ chosen: answer }) => !answer) && <p>{labels.skipped}: {attempts.filter(({ chosen: answer }) => !answer).length}</p>}
            <details className="rounded-xl border border-border p-3">
              <summary className="cursor-pointer rounded text-sm font-medium">{labels.review}</summary>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
                {attempts.map(({ question: asked, chosen: answer }) => (
                  <li key={asked.piece.id}>
                    <strong>{asked.piece.work[language]}</strong> · {asked.piece.composer[language]}
                    {!answer ? ` · ${labels.skipped.toLocaleLowerCase(language)}` : answer.id === asked.piece.id ? ` · ${labels.correct}` : ` · ${labels.incorrect} ${asked.piece[asked.kind][language]}`}
                  </li>
                ))}
              </ol>
            </details>
            <Button type="button" className="min-h-11" onClick={() => begin()}>{labels.back}</Button>
          </>
        )}
        {!questions.length && (
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer">{labels.source}</summary>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {TOPIC_PIECES.map((piece) => <li key={piece.id}><a href={piece.source} className="underline" target="_blank" rel="noreferrer">{piece.work[language]} ({piece.edition})</a></li>)}
              <li><a href="https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html" className="underline" target="_blank" rel="noreferrer">FreePats Upright Piano KW · CC0</a></li>
            </ul>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
