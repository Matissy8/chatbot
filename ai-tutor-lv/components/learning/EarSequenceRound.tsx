"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EarTrainingAudio, type EarAnswer, type Tuning } from "@/lib/ear-training";
import type { EarExercise, EarSubject } from "@/lib/ear-training-modes";
import { earSequenceAudio, gradeEarSequence, type ChordNames, type EarSequenceMark } from "@/lib/ear-training-sequence";
import type { Language } from "@/lib/i18n";

export const sequenceCopy = {
  lv: { mode: "Treniņa veids", single: "Pa vienam", sequence: "Secībā", length: "Virknes garums", start: "Sākt virkni",
    intro: "Noklausies virkni un ieraksti visas atbildes tādā pašā secībā.", degrees: "Pakāpes var trenēt režīmā «Pa vienam».",
    instructions: "Katrs klikšķis atskaņo virkni vienu reizi. Kad tā beidzas, vari pats atskaņot vēlreiz.",
    keyHelp: "Kadence skan vienreiz, virknes sākumā.", play: "Atskaņot virkni", again: "Atskaņot virkni vēlreiz", playing: "Virkne skan…",
    answers: "Atbildes secībā", intervalHint: "Raksti vienu atbildi rindā vai atdali tās ar semikolu. Piemēri: tīra kvinta, m3.",
    chordHint: "Raksti vienu atbildi rindā vai atdali tās ar semikolu. Piemēri: mažora trijskanis, m7.",
    submit: "Pārbaudīt virkni", wait: "Pirms iesniegšanas noklausies visu virkni.", count: "Ieraksti tieši {count} atbildes, neatstājot tukšas vietas.",
    failed: "Neizdevās atskaņot virkni. Mēģini vēlreiz.", score: "Pareizi: {correct} no {total}", number: "Nr.",
    given: "Tava atbilde", expected: "Pareizā atbilde", status: "Vērtējums", correct: "Pareizi", wrong: "Nepareizi", back: "Atpakaļ pie iestatījumiem" },
  en: { mode: "Practice format", single: "One at a time", sequence: "In sequence", length: "Sequence length", start: "Start sequence",
    intro: "Listen to the sequence and enter all answers in the same order.", degrees: "Scale-degree practice is available in One at a time.",
    instructions: "Each click plays the sequence once. When it ends, you can replay it yourself.",
    keyHelp: "The cadence sounds once at the start of the sequence.", play: "Play sequence", again: "Play sequence again", playing: "Playing sequence…",
    answers: "Answers in order", intervalHint: "Use one answer per line or separate them with semicolons. Examples: perfect fifth, m3.",
    chordHint: "Use one answer per line or separate them with semicolons. Examples: major triad, m7.",
    submit: "Check sequence", wait: "Listen to the full sequence before submitting.", count: "Enter exactly {count} answers without leaving gaps.",
    failed: "The sequence could not play. Try again.", score: "Correct: {correct} of {total}", number: "No.",
    given: "Your answer", expected: "Correct answer", status: "Result", correct: "Correct", wrong: "Incorrect", back: "Back to settings" },
  ru: { mode: "Формат тренировки", single: "По одному", sequence: "Последовательность", length: "Длина последовательности", start: "Начать последовательность",
    intro: "Прослушай последовательность и введи ответы в том же порядке.", degrees: "Ступени можно тренировать в режиме «По одному».",
    instructions: "Одно нажатие воспроизводит последовательность один раз. После окончания её можно запустить снова.",
    keyHelp: "Каденция звучит один раз в начале последовательности.", play: "Воспроизвести последовательность", again: "Воспроизвести ещё раз", playing: "Звучит последовательность…",
    answers: "Ответы по порядку", intervalHint: "Пиши по одному ответу в строке или разделяй их точкой с запятой. Например: чистая квинта, m3.",
    chordHint: "Пиши по одному ответу в строке или разделяй их точкой с запятой. Например: мажорное трезвучие, m7.",
    submit: "Проверить последовательность", wait: "Прослушай всю последовательность перед отправкой.", count: "Введи ровно {count} ответов без пропусков.",
    failed: "Не удалось воспроизвести последовательность. Попробуй ещё раз.", score: "Правильно: {correct} из {total}", number: "№",
    given: "Твой ответ", expected: "Правильный ответ", status: "Результат", correct: "Правильно", wrong: "Неправильно", back: "Вернуться к настройкам" },
} as const;

export function EarSequenceRound({ tasks, language, tuning, subject, chordNames, answerText, onBack }: {
  tasks: readonly EarExercise[]; language: Language; tuning: Tuning; subject: EarSubject; chordNames: ChordNames;
  answerText: (answer: EarAnswer) => string; onBack: () => void;
}) {
  const copy = sequenceCopy[language];
  const audio = useRef<EarTrainingAudio | null>(null);
  const inFlight = useRef(false);
  const turn = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [heard, setHeard] = useState(false);
  const [input, setInput] = useState("");
  const [marks, setMarks] = useState<EarSequenceMark[] | null>(null);
  const [invalidCount, setInvalidCount] = useState(false);
  const [audioError, setAudioError] = useState(false);
  useEffect(() => () => {
    turn.current++;
    inFlight.current = false;
    audio.current?.dispose();
    audio.current = null;
  }, []);

  async function play() {
    if (inFlight.current) return;
    inFlight.current = true;
    const generation = ++turn.current;
    const player = audio.current ??= new EarTrainingAudio();
    setPlaying(true);
    setAudioError(false);
    try {
      if (await player.play(earSequenceAudio(tasks), tuning) && turn.current === generation) setHeard(true);
    } catch {
      if (turn.current === generation) setAudioError(true);
    } finally {
      if (turn.current === generation) {
        inFlight.current = false;
        setPlaying(false);
      }
    }
  }

  return <section className="space-y-4">
    <p className="text-sm text-muted-foreground">{copy.instructions}</p>
    <Button type="button" className="min-h-11 h-auto whitespace-normal" disabled={playing} onClick={() => void play()}>
      <Play aria-hidden="true" />{playing ? copy.playing : heard ? copy.again : copy.play}
    </Button>
    {audioError && <p role="alert" className="text-destructive">{copy.failed}</p>}
    {!marks ? <form className="space-y-2" onSubmit={(event) => {
      event.preventDefault();
      if (!heard || inFlight.current) return;
      const result = gradeEarSequence(tasks, input, subject, chordNames);
      if (result) setMarks(result);
      else setInvalidCount(true);
    }}>
      <label htmlFor="ear-sequence-answers" className="block font-medium">{copy.answers}</label>
      <p id="ear-sequence-hint" className="text-sm text-muted-foreground">{subject === "intervals" ? copy.intervalHint : copy.chordHint}</p>
      <textarea id="ear-sequence-answers" className="w-full rounded-md border border-input bg-background p-3 text-base" rows={Math.min(tasks.length + 1, 7)}
        maxLength={1500} aria-describedby="ear-sequence-hint" aria-invalid={invalidCount} spellCheck={false} value={input} onChange={(event) => {
          setInput(event.currentTarget.value);
          setInvalidCount(false);
        }} />
      {!heard && <p className="text-sm text-muted-foreground">{copy.wait}</p>}
      {invalidCount && <p role="alert" className="text-destructive">{copy.count.replace("{count}", String(tasks.length))}</p>}
      <Button type="submit" className="min-h-11" disabled={!heard || playing}>{copy.submit}</Button>
    </form> : <>
      <p role="status" className="font-medium">{copy.score.replace("{correct}", String(marks.filter(mark => mark.correct).length)).replace("{total}", String(marks.length))}</p>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-sm">
          <thead><tr className="border-b">
            <th scope="col" className="w-9 p-1">{copy.number}</th><th scope="col" className="p-1">{copy.given}</th>
            <th scope="col" className="p-1">{copy.expected}</th><th scope="col" className="p-1">{copy.status}</th>
          </tr></thead>
          <tbody>{marks.map((mark, index) => <tr key={index} className="border-b align-top">
            <th scope="row" className="p-1">{index + 1}</th><td className="p-1 break-words">{mark.raw}</td>
            <td className="p-1 break-words">{answerText(mark.expected)}</td><td className="p-1 break-words">{mark.correct ? copy.correct : copy.wrong}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </>}
    <Button type="button" variant="outline" className="min-h-11" onClick={onBack}>{copy.back}</Button>
  </section>;
}
