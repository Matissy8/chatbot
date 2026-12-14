"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Headphones, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Language } from "@/lib/i18n";
import { useAppSession } from "@/components/providers/app-provider";
import { fetchJson } from "@/lib/fetch-json";
import { LISTENING_PACKS, PACK_IDS, ROUND_LEVELS, listeningRandom, listeningRoundSettings, type PackId } from "@/lib/topic-listening-packs";
import {
  availableQuizModes, createListeningRound, formatListeningPoints, gradeListeningAnswer, listeningQuestionMax, listeningXpFromTenths, writtenFields,
  type Difficulty, type ListeningClip, type ListeningGrade, type ListeningQuestion, type ListeningTarget, type ListeningSubmission, type QuizMode, type WrittenInput,
} from "@/lib/topic-listening-engine";

const copy = {
  lv: {
    title: "Atpazīsti skaņdarbu", intro: "Noklausies fragmentu un atpazīsti skaņdarbu vai konkrētu tēmu.",
    pack: "Tēmu komplekts", packs: { classic: "Četri pazīstami skaņdarbi", impressionism: "Impresionisms: Debisī un Ravēls" },
    difficulty: "Grūtības pakāpe", levels: { easy: "Viegla", medium: "Vidēja", hard: "Grūta" },
    descriptions: { easy: "2 varianti · 0,6 p. par pareizu atbildi", medium: "Līdz 4 variantiem · 0,8 p. par pareizu atbildi", hard: "Raksti pats · līdz 1,0 p. ar soli 0,1" },
    amount: "Jautājumu skaits", all: "Visi atskaņojamie", ready: "Atskaņojami", noClips: "Šim komplektam vēl nav pārbaudīta audio. Apskati tēmu sarakstu zemāk.",
    roundSize: "Šajā raundā", mode: "Jautājumu veids", kinds: { mixed: "Jaukts", work: "Skaņdarbs", composer: "Komponists", section: "Daļa", theme: "Tēma", feature: "Ko tu dzirdi?" },
    prompts: { work: "Kurš skaņdarbs skanēja?", composer: "Kas sacerējis šo skaņdarbu?", section: "Kura skaņdarba daļa skanēja?", theme: "Kura tēma skanēja?", feature: "Kura iezīme šajā fragmentā ir vislabāk dzirdama?" },
    writtenPrompt: "Uzraksti pilnu atbildi", writtenRule: "Par katru lauku ir atsevišķi punkti. Arī nepilnu atbildi vari iesniegt. Atbildes redzēsi raunda beigās.",
    fields: { composer: "Komponista vārds un uzvārds", work: "Skaņdarba pilns nosaukums", section: "Daļa", theme: "Tēma" },
    submit: "Iesniegt atbildi", blank: "Nav atbildes",
    start: "Sākt klausīšanos", back: "Atpakaļ pie režīmiem", play: "Atskaņot fragmentu", pause: "Pauzēt", repeat: "Atskaņot vēlreiz",
    listenFirst: "Lai atbildētu, vispirms noklausies fragmentu.", playing: "Fragments skan…",
    playingError: "Neizdevās atskaņot fragmentu. Pamēģini vēlreiz; ja skaņas nav, vari šo jautājumu izlaist.",
    skip: "Izlaist fragmentu", correct: "Pareizi!", incorrect: "Pareizā atbilde:", next: "Tālāk", viewResult: "Skatīt rezultātu",
    finished: "Viktorīna pabeigta", result: "Pareizas atbildes", points: "Punkti", skipped: "Izlaisti audio kļūdas dēļ", review: "Apskatīt atbildes", yourAnswer: "Tava atbilde",
    source: "Partitūra un avots", license: "Licence", progress: "Jautājums", other: "Rakstiskais režīms (MI)", audio: "Klausīšanās režīms",
    catalogue: "Tēmu saraksts un avoti", pending: "Nav iekļauts vērtētajos jautājumos", external: "Klausīties pie izpildītāja",
    xpRule: "XP = raunda punktu summa × 5. Noapaļo uz augšu, ja decimāldaļa ir vismaz 0,65.",
    xpSaved: "Pieskaitītie XP", xpPractice: "Aprēķinātie XP (nav saglabāti)", xpSaving: "Saglabā XP…", xpError: "XP vēl nav saglabāti.", xpRetry: "Mēģināt saglabāt vēlreiz", xpGuest: "Pieslēdzies, lai glabātu XP kontā.",
  },
  en: {
    title: "Recognise the piece", intro: "Listen to the excerpt and identify the work or theme.",
    pack: "Listening set", packs: { classic: "Four familiar works", impressionism: "Impressionism: Debussy and Ravel" },
    difficulty: "Difficulty", levels: { easy: "Easy", medium: "Medium", hard: "Hard" },
    descriptions: { easy: "2 choices · 0.6 points per correct answer", medium: "Up to 4 choices · 0.8 points per correct answer", hard: "Type your answer · up to 1.0 point, in tenths" },
    amount: "Number of questions", all: "All playable excerpts", ready: "Playable", noClips: "This set has no verified audio yet. You can browse the catalogue below.",
    roundSize: "In this round", mode: "Question type", kinds: { mixed: "Mixed", work: "Piece", composer: "Composer", section: "Movement", theme: "Theme", feature: "What do you hear?" },
    prompts: { work: "Which piece did you hear?", composer: "Who composed this piece?", section: "Which movement did you hear?", theme: "Which theme did you hear?", feature: "Which feature is clearest in this excerpt?" },
    writtenPrompt: "Write your full answer", writtenRule: "Each field carries points. You can submit an incomplete answer. Answers appear at the end of the round.",
    fields: { composer: "Composer’s full name", work: "Full title of the work", section: "Movement", theme: "Theme" },
    submit: "Submit answer", blank: "No answer",
    start: "Start listening", back: "Back to modes", play: "Play excerpt", pause: "Pause", repeat: "Play again",
    listenFirst: "Listen to the excerpt before answering.", playing: "Playing excerpt…",
    playingError: "The excerpt could not play. Try again, or skip this question if audio is unavailable.",
    skip: "Skip excerpt", correct: "Correct!", incorrect: "Correct answer:", next: "Next", viewResult: "See results",
    finished: "Quiz complete", result: "Correct answers", points: "Points", skipped: "Skipped due to audio errors", review: "Review answers", yourAnswer: "Your answer",
    source: "Score and source", license: "Licence", progress: "Question", other: "Written mode (AI)", audio: "Listening mode",
    catalogue: "Theme catalogue and sources", pending: "Not drawn in scored rounds", external: "Listen at the source",
    xpRule: "XP = total round points × 5. Round up when the fractional part is at least 0.65.",
    xpSaved: "XP earned", xpPractice: "Calculated XP (not saved)", xpSaving: "Saving XP…", xpError: "XP has not been saved.", xpRetry: "Try saving again", xpGuest: "Sign in to save XP to your account.",
  },
  ru: {
    title: "Узнай произведение", intro: "Послушайте отрывок и определите произведение или тему.",
    pack: "Набор тем", packs: { classic: "Четыре знакомых произведения", impressionism: "Импрессионизм: Дебюсси и Равель" },
    difficulty: "Сложность", levels: { easy: "Лёгкая", medium: "Средняя", hard: "Сложная" },
    descriptions: { easy: "2 варианта · 0,6 балла за верный ответ", medium: "До 4 вариантов · 0,8 балла за верный ответ", hard: "Напишите ответ · до 1,0 балла с шагом 0,1" },
    amount: "Число вопросов", all: "Все доступные отрывки", ready: "Доступно аудио", noClips: "Проверенные записи ещё не добавлены. Список тем доступен ниже.",
    roundSize: "В этом раунде", mode: "Тип вопроса", kinds: { mixed: "Смешанный", work: "Произведение", composer: "Композитор", section: "Часть", theme: "Тема", feature: "Что слышно?" },
    prompts: { work: "Какое произведение прозвучало?", composer: "Кто написал это произведение?", section: "Какая часть прозвучала?", theme: "Какая тема прозвучала?", feature: "Какая особенность в отрывке слышна лучше всего?" },
    writtenPrompt: "Напишите полный ответ", writtenRule: "Баллы начисляются отдельно за каждое поле. Можно сдать неполный ответ. Решения появятся в конце раунда.",
    fields: { composer: "Имя и фамилия композитора", work: "Полное название произведения", section: "Часть", theme: "Тема" },
    submit: "Отправить ответ", blank: "Нет ответа",
    start: "Начать слушать", back: "К выбору режима", play: "Прослушать отрывок", pause: "Пауза", repeat: "Прослушать ещё раз",
    listenFirst: "Сначала прослушайте отрывок.", playing: "Отрывок звучит…",
    playingError: "Не удалось воспроизвести отрывок. Попробуйте снова или пропустите вопрос.",
    skip: "Пропустить отрывок", correct: "Верно!", incorrect: "Правильный ответ:", next: "Далее", viewResult: "Показать результат",
    finished: "Викторина завершена", result: "Правильных ответов", points: "Баллы", skipped: "Пропущено из-за ошибок звука", review: "Посмотреть ответы", yourAnswer: "Ваш ответ",
    source: "Ноты и источник", license: "Лицензия", progress: "Вопрос", other: "Письменный режим (ИИ)", audio: "Режим прослушивания",
    catalogue: "Список тем и источники", pending: "Не входит в оцениваемые раунды", external: "Слушать у исполнителя",
    xpRule: "XP = сумма баллов за раунд × 5. Округление вверх при дробной части от 0,65.",
    xpSaved: "Начислено XP", xpPractice: "Расчёт XP (не сохранено)", xpSaving: "Сохраняем XP…", xpError: "XP ещё не сохранены.", xpRetry: "Повторить сохранение", xpGuest: "Войдите, чтобы сохранить XP в профиле.",
  },
} satisfies Record<Language, unknown>;

export function ListeningQuizModeButton({ language, written, onChange }:
  { language: Language; written: boolean; onChange: () => void }) {
  const labels = copy[language];
  return <Button type="button" className="min-h-11" variant="ghost" onClick={onChange}>{written ? labels.audio : labels.other}</Button>;
}

type Attempt = Readonly<{
  question: ListeningQuestion;
  points: number;
  skipped?: true;
  wrongLabel?: string;
  input?: WrittenInput;
  grade?: ListeningGrade;
  submission: ListeningSubmission;
}>;
type SavedReward = { points: number; possible: number; xp: number };
const optionClass = "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border p-3 text-sm has-checked:border-primary has-checked:bg-primary/10";

function targetLabel(target: ListeningTarget, language: Language) {
  return [target.work.label[language], target.section?.label[language], target.theme?.label[language]].filter(Boolean).join(" · ");
}

function Source({ clip, language }: { clip: ListeningClip; language: Language }) {
  return <span className="break-words text-xs text-muted-foreground">
    <a className="underline" href={clip.url} target="_blank" rel="noreferrer">{clip.credit}</a>
    {clip.licenseUrl && <> · <a className="underline" href={clip.licenseUrl} target="_blank" rel="noreferrer">{copy[language].license}</a></>}
  </span>;
}

export function PieceListeningQuiz({ language }: { language: Language }) {
  const labels = copy[language];
  const { session, refreshSession } = useAppSession();
  const canSave = Boolean(session && !session.isGuest);
  const [pack, setPack] = useState<PackId>("classic");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [mode, setMode] = useState<QuizMode>("mixed");
  const [amount, setAmount] = useState<10 | "all">(10);
  const [questions, setQuestions] = useState<ListeningQuestion[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [chosen, setChosen] = useState<string>();
  const [input, setInput] = useState<WrittenInput>({});
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [starting, setStarting] = useState(false);
  const [token, setToken] = useState<string>();
  const [reward, setReward] = useState<SavedReward>();
  const [rewardStatus, setRewardStatus] = useState<"practice" | "saving" | "error" | "saved">("practice");
  const nextIndex = useRef(0);
  const startBusy = useRef(false);
  const saveBusy = useRef(false);
  const audio = useRef<HTMLAudioElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = attempts.length;
  const question = questions[index];
  const hard = difficulty === "hard";
  const finished = questions.length > 0 && !question;
  const pool = LISTENING_PACKS[pack];
  const ready = pool.filter((target) => target.clips.length > 0).length;
  const modes = availableQuizModes(pool, language);
  const selectedMode = modes.includes(mode) ? mode : "mixed";
  const config = { pack, difficulty, mode: selectedMode, amount, language } as const;
  const settings = listeningRoundSettings(config);
  const previewSize = questions.length ? 0 : createListeningRound(pool, settings, () => 0.5).length;
  const total = attempts.reduce((sum, item) => sum + item.points, 0);
  const skipped = attempts.filter((item) => item.skipped).length;
  const questionMax = listeningQuestionMax(difficulty);
  const possible = (attempts.length - skipped) * questionMax;
  const pts = (n: number) => formatListeningPoints(n, language);
  const review = (q: ListeningQuestion) => writtenFields(q.target);
  const moveFocus = () => heading.current?.focus();

  useEffect(() => {
    const player = audio.current;
    return () => { player?.pause(); };
  }, [question]);

  function clearAudio() {
    audio.current?.pause();
    setPlaying(false); setHeard(false); setLoadError(false);
  }
  async function saveRound(finishedAttempts: Attempt[], roundToken: string) {
    if (saveBusy.current) return;
    saveBusy.current = true;
    setRewardStatus("saving");
    try {
      const result = await fetchJson<SavedReward>("/api/topic-listening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "finish", token: roundToken, answers: finishedAttempts.map(({ submission }) => submission) }),
        timeoutMs: 15_000,
      });
      setReward(result); setRewardStatus("saved");
      void refreshSession().catch(() => undefined);
    } catch {
      setRewardStatus("error");
    } finally { saveBusy.current = false; }
  }

  async function begin(active: boolean) {
    if (startBusy.current || saveBusy.current) return;
    clearAudio();
    setAttempts([]); setChosen(undefined); setInput({});
    setToken(undefined); setReward(undefined); setRewardStatus("practice");
    nextIndex.current = 0;
    if (!active) {
      setQuestions([]);
      moveFocus();
      return;
    }
    startBusy.current = true;
    setStarting(true);
    try {
      if (canSave) {
        const start = await fetchJson<{ token: string; seed: number }>("/api/topic-listening", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "start", config }),
          timeoutMs: 8_000,
        });
        setToken(start.token);
        setQuestions(createListeningRound(pool, settings, listeningRandom(start.seed)));
      } else {
        setQuestions(createListeningRound(pool, settings));
      }
    } catch {
      setQuestions(createListeningRound(pool, settings));
    } finally {
      startBusy.current = false;
      setStarting(false);
      moveFocus();
    }
  }

  function advance(attempt: Attempt) {
    if (attempt.question !== question || nextIndex.current !== index) return;
    nextIndex.current += 1;
    clearAudio();
    const updated = [...attempts, attempt];
    setAttempts(updated);
    setChosen(undefined); setInput({});
    if (updated.length === questions.length && token) void saveRound(updated, token);
    moveFocus();
  }

  function submitWritten(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question || question.kind !== "written" || !heard || playing || !Object.values(input).some((value) => value?.trim())) return;
    const grade = gradeListeningAnswer(question.target, input);
    advance({ question, points: grade.tenths, input, grade, submission: { kind: "written", fields: input } });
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
          {question ? `${labels.progress} ${index + 1} / ${questions.length}` : finished ? labels.finished : labels.pack}
        </h2>
        {!question && !finished && (
          <>
            <fieldset className="grid gap-2 sm:grid-cols-2" aria-label={labels.pack}>
              {PACK_IDS.map((id) => <label key={id} className={optionClass}>
                <input type="radio" name="listening-pack" value={id} checked={pack === id} onChange={() => { setPack(id); setMode("mixed"); }} className="accent-primary" />
                <span>{labels.packs[id]} {id === "impressionism" && <span className="block text-xs text-muted-foreground">{labels.ready}: {LISTENING_PACKS[id].filter((target) => target.clips.length).length} / {LISTENING_PACKS[id].length}</span>}</span>
              </label>)}
            </fieldset>
            <fieldset className="grid gap-2 sm:grid-cols-3">
              <legend className="mb-2 text-sm font-medium">{labels.difficulty}</legend>
              {ROUND_LEVELS.map((level) => <label key={level} className={optionClass}>
                <input type="radio" name="listening-difficulty" value={level} checked={difficulty === level} onChange={() => setDifficulty(level)} className="accent-primary" />
                <span>{labels.levels[level]}<span className="block text-xs text-muted-foreground">{labels.descriptions[level]}</span></span>
              </label>)}
            </fieldset>
            {!hard && ready > 0 && <fieldset className="grid gap-2 sm:grid-cols-3">
              <legend className="mb-2 text-sm font-medium">{labels.mode}</legend>
              {modes.map((kind) => <label key={kind} className={optionClass}>
                <input type="radio" name="listening-mode" checked={selectedMode === kind} value={kind} onChange={() => setMode(kind)} className="accent-primary" />
                {labels.kinds[kind]}
              </label>)}
            </fieldset>}
            {ready > 10 && <label className="flex flex-wrap items-center gap-2 text-sm">
              {labels.amount}
              <select value={amount} onChange={(event) => setAmount(event.target.value === "all" ? "all" : 10)} className="min-h-11 rounded-lg border border-border bg-background px-2">
                <option value="10">10</option><option value="all">{labels.all}</option>
              </select>
            </label>}
            {ready === 0 ? <p role="status" className="text-sm text-muted-foreground">{labels.noClips}</p>
              : <p className="text-sm text-muted-foreground">{labels.roundSize}: {previewSize}</p>}
            <Button type="button" disabled={!previewSize || starting} className="min-h-11" onClick={() => void begin(true)}>{labels.start}</Button>
          </>
        )}
        {question && (
          <>
            <audio key={question.id} ref={audio} src={question.clip.path} preload="none"
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
              onEnded={() => { setPlaying(false); setHeard(true); }}
              onError={() => { setPlaying(false); setLoadError(true); }} />
            <Button type="button" className="min-h-11 gap-2" variant="secondary" onClick={play}>
              {playing ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
              {playing ? labels.pause : heard ? labels.repeat : labels.play}
            </Button>
            {!heard && !loadError && <p role="status" className="text-sm text-muted-foreground">{playing ? labels.playing : labels.listenFirst}</p>}
            {loadError && <p role="alert" className="text-sm text-destructive">{labels.playingError}</p>}
            {question.kind === "written" ? (
              <form onSubmit={submitWritten} className="space-y-3">
                <fieldset disabled={!heard || playing} className="grid gap-3 sm:grid-cols-2">
                  <legend className="mb-2 font-medium">{labels.writtenPrompt}</legend>
                  {review(question).map(({ field, possible: worth }) => <label key={field} className="space-y-1 text-sm">
                    <span className="block font-medium">{labels.fields[field]} <span className="text-xs text-muted-foreground">({pts(worth)})</span></span>
                    <input type="text" maxLength={180} value={input[field] ?? ""} onChange={(event) => {
                      const value = event.target.value;
                      setInput((current) => ({ ...current, [field]: value }));
                    }} autoComplete="off" spellCheck={false} className="min-h-11 w-full rounded-lg border border-border bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60" />
                  </label>)}
                </fieldset>
                <p className="text-xs text-muted-foreground">{labels.writtenRule}</p>
                <Button type="submit" className="min-h-11" disabled={!heard || playing || !Object.values(input).some((value) => value?.trim())}>{labels.submit}<ArrowRight aria-hidden="true" /></Button>
              </form>
            ) : (
              <>
                <fieldset disabled={!heard || Boolean(chosen) || playing} className="space-y-2.5">
                  <legend className="font-medium">{labels.prompts[question.kind]}</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((option) => (
                      <Button key={option.id} type="button" variant="outline" aria-pressed={chosen === option.id}
                        className={`min-h-12 h-auto justify-start whitespace-normal text-left [overflow-wrap:anywhere] ${chosen && question.answer.id === option.id ? "border-emerald-500/60 bg-emerald-500/10 disabled:opacity-100" : chosen === option.id ? "border-destructive/70 disabled:opacity-100" : ""}`}
                        onClick={() => { if (heard && !playing) setChosen((current) => current ?? option.id); }}>
                        {option.label[language]}
                      </Button>
                    ))}
                  </div>
                </fieldset>
                {chosen && <div role="status" className="space-y-1">
                  <p className="font-semibold">{chosen === question.answer.id ? labels.correct : `${labels.incorrect} ${question.answer.label[language]}.`}</p>
                  <p className="text-sm">{question.target.composer.label[language]}: {targetLabel(question.target, language)}{question.target.explanation && ` · ${question.target.explanation[language]}`}</p>
                  <Source clip={question.clip} language={language} />
                </div>}
                {chosen && <Button type="button" className="min-h-11" onClick={() => advance({
                  question,
                  points: chosen === question.answer.id ? questionMax : 0,
                  submission: { kind: "choice", id: chosen },
                  wrongLabel: chosen === question.answer.id ? undefined : question.options.find((item) => item.id === chosen)?.label[language],
                })}>{index + 1 === questions.length ? labels.viewResult : labels.next}<ArrowRight aria-hidden="true" /></Button>}
              </>
            )}
            <div className="flex flex-wrap gap-2">
              {!chosen && loadError && !heard && <Button type="button" variant="outline" className="min-h-11" onClick={() => advance({ question, points: 0, skipped: true, submission: { kind: "skip" } })}>{labels.skip}</Button>}
              <Button type="button" variant="ghost" className="min-h-11" onClick={() => void begin(false)}>{labels.back}</Button>
            </div>
          </>
        )}
        {finished && (
          <>
            <p className="font-semibold">{labels.points}: {pts(reward?.points ?? total)} / {pts(reward?.possible ?? possible)}</p>
            {!hard && <p className="text-sm">{labels.result}: {attempts.filter((a) => a.points > 0).length} / {attempts.length - skipped}</p>}
            {rewardStatus === "saving" ? <p role="status">{labels.xpSaving}</p>
              : reward ? <p role="status" className="font-semibold">{labels.xpSaved}: +{reward.xp} XP</p>
              : <p className="text-sm">{labels.xpPractice}: {listeningXpFromTenths(total)} XP{!canSave && ` · ${labels.xpGuest}`}</p>}
            <p className="text-xs text-muted-foreground">{labels.xpRule}</p>
            {rewardStatus === "error" && token && <div role="alert" className="space-y-2 text-sm"><p>{labels.xpError}</p><Button type="button" onClick={() => void saveRound(attempts, token)} variant="outline">{labels.xpRetry}</Button></div>}
            {skipped > 0 && <p className="text-sm">{labels.skipped}: {skipped}</p>}
            <details className="rounded-xl border border-border p-3" open={hard || undefined}>
              <summary className="cursor-pointer rounded text-sm font-medium">{labels.review}</summary>
              <ol className="mt-2 list-decimal space-y-4 pl-5 text-sm">
                {attempts.map((attempt) => (
                  <li key={attempt.question.id} className="space-y-1">
                    <strong>{attempt.question.target.composer.label[language]}: {targetLabel(attempt.question.target, language)}</strong>
                    {attempt.skipped ? ` · ${labels.skip}` : hard ? ` · ${pts(attempt.points)} / ${pts(questionMax)}` : ` · ${attempt.points ? labels.correct : `${labels.yourAnswer}: ${attempt.wrongLabel ?? labels.blank}`} · ${pts(attempt.points)} / ${pts(questionMax)}`}
                    {attempt.grade && <ul className="space-y-1 text-xs text-muted-foreground">
                      {attempt.grade.fields.map(({ field, earned, possible: fieldMax }) => <li key={field} className="break-words">
                        {labels.fields[field]}: {attempt.input?.[field]?.trim() || labels.blank} · {pts(earned)} / {pts(fieldMax)}
                      </li>)}
                    </ul>}
                    <Source clip={attempt.question.clip} language={language} />
                  </li>
                ))}
              </ol>
            </details>
            <Button type="button" disabled={rewardStatus === "saving"} className="min-h-11" onClick={() => void begin(false)}>{labels.back}</Button>
          </>
        )}
        {!questions.length && (
          <details className="text-sm text-muted-foreground">
            <summary className="cursor-pointer">{labels.catalogue}</summary>
            <ul className="mt-2 list-disc space-y-2 pl-4">
              {pool.map((target) => <li key={target.id}>
                {target.composer.label[language]}: {targetLabel(target, language)}
                {target.clips.length ? target.clips.map((clip) => <div key={clip.id}><Source clip={clip} language={language} /></div>) : <div className="text-xs">
                  {labels.pending}{target.study && <> · <a className="underline" href={target.study.url} target="_blank" rel="noreferrer">{labels.external}: {target.study.performer}</a></>}
                </div>}
              </li>)}
            </ul>
          </details>
        )}
      </CardContent>
    </Card>
  );
}
