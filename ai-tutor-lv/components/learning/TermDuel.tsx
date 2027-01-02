"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Flame, RotateCcw, Timer, Trophy } from "lucide-react";
import type { Language } from "@/lib/i18n";
import {
  MUSIC_DUEL_CATEGORIES,
  MUSIC_DUEL_TERMS,
  MUSIC_DUEL_PAIR_COUNTS,
  createMusicDuelRound,
  musicDuelPool,
  type MusicDuelPairCount,
  type MusicDuelTopic,
  type MusicDuelCategory,
  type MusicDuelTerm,
} from "@/lib/music-terms-duel";

const WRONG_FLASH_MS = 450;

const LABELS: Record<Language, {
  all: string;
  categories: Record<MusicDuelCategory, string>;
  italian: string;
  translation: string;
  combo: string;
  seconds: string;
  newRound: string;
  doneIn: string;
  perfect: string;
  mistakes: string;
  next: string;
  category: string;
  similar: string;
  pairs: string;
  matched: string;
  revision: string;
  count: (n: number) => string;
  guidance: string;
}> = {
  lv: {
    all: "Visas tēmas",
    categories: { Tempi: "Tempi", Dinamika: "Dinamika", "Artikulācija un raksturs": "Artikulācija un raksturs", "Atskaņojuma secība": "Atskaņojuma secība" },
    italian: "Itāliski",
    translation: "Latviski",
    combo: "Combo",
    seconds: "s",
    newRound: "Jauns",
    doneIn: "Duelis pabeigts sekundēs:",
    perfect: "Perfekti — nevienas kļūdas!",
    mistakes: "Kļūdas:",
    next: "Nākamais raunds",
    category: "Tēma",
    similar: "Līdzīgie vārdi",
    pairs: "Pāru skaits",
    matched: "Savienoti",
    revision: "Atkārto šos pārus",
    count: (n) => `${n} itāļu ${n%10===1&&n%100!==11?"apzīmējums":n%10===0||n%100>=11&&n%100<=19?"apzīmējumu":"apzīmējumi"}`,
    guidance: "Salīdzini radniecīgus apzīmējumus, piemēram, piano un pianissimo.",
  },
  en: {
    all: "All topics",
    categories: { Tempi: "Tempo", Dinamika: "Dynamics", "Artikulācija un raksturs": "Articulation and character", "Atskaņojuma secība": "Repeats and directions" },
    italian: "Italian",
    translation: "English",
    combo: "Combo",
    seconds: "s",
    newRound: "New",
    doneIn: "Duel finished in seconds:",
    perfect: "Perfect — no mistakes!",
    mistakes: "Mistakes:",
    next: "Next round",
    category: "Topic",
    similar: "Similar terms",
    pairs: "Pairs per round",
    matched: "Matched",
    revision: "Review these pairs",
    count: (n) => `${n} Italian ${n===1?"marking":"markings"}`,
    guidance: "Contrast related markings, such as piano and pianissimo.",
  },
  ru: {
    all: "Все темы",
    categories: { Tempi: "Темпы", Dinamika: "Динамика", "Artikulācija un raksturs": "Артикуляция и характер", "Atskaņojuma secība": "Порядок исполнения" },
    italian: "По-итальянски",
    translation: "По-русски",
    combo: "Комбо",
    seconds: "с",
    newRound: "Заново",
    doneIn: "Дуэль завершена за секунд:",
    perfect: "Идеально — без ошибок!",
    mistakes: "Ошибки:",
    next: "Следующий раунд",
    category: "Тема",
    similar: "Похожие термины",
    pairs: "Пар в раунде",
    matched: "Найдено пар",
    revision: "Повтори эти пары",
    count: (n) => `Итальянские обозначения: ${n}`,
    guidance: "Сравни похожие обозначения, например piano и pianissimo.",
  },
};

export default function TermDuel({ language }: { language: Language }) {
  const labels = LABELS[language];
  const [category, setCategory] = useState<MusicDuelTopic>("Visi");
  const [size, setSize] = useState<MusicDuelPairCount>(5);
  const [round, setRound] = useState(() => createMusicDuelRound("Visi", 5));
  const history = useRef(new Map<MusicDuelTopic, Set<string>>());
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrong, setWrong] = useState<{ left: string; right: string } | null>(null);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [reviewIds, setReviewIds] = useState<string[]>([]);
  const [seconds, setSeconds] = useState(0);
  const wrongTimer = useRef<number | undefined>(undefined);

  const isDone = round.left.length > 0 && matchedIds.length === round.left.length;

  useEffect(() => {
    if (isDone) return;
    const interval = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [isDone, round]);

  useEffect(() => () => window.clearTimeout(wrongTimer.current), []);

  const startRound = useCallback((nextCategory: MusicDuelTopic, nextSize: MusicDuelPairCount) => {
    window.clearTimeout(wrongTimer.current);
    const previous = new Set(round.left.map(({ id }) => id));
    const completed = history.current.get(category) ?? new Set<string>();
    for (const id of previous) completed.add(id);
    history.current.set(category, completed);
    let nextHistory = history.current.get(nextCategory) ?? new Set<string>();
    if (musicDuelPool(nextCategory).every(({ id }) => nextHistory.has(id))) {
      nextHistory = new Set<string>();
      history.current.set(nextCategory, nextHistory);
    }
    setCategory(nextCategory);
    setSize(nextSize);
    setRound(createMusicDuelRound(nextCategory, nextSize, nextHistory, previous));
    setMatchedIds([]);
    setSelectedLeft(null);
    setSelectedRight(null);
    setWrong(null);
    setCombo(0);
    setMistakes(0);
    setReviewIds([]);
    setSeconds(0);
  }, [category, round.left]);

  function evaluate(leftId: string, rightId: string) {
    if (leftId === rightId) {
      setMatchedIds((current) => [...current, leftId]);
      setCombo((value) => value + 1);
      setSelectedLeft(null);
      setSelectedRight(null);
      return;
    }
    setWrong({ left: leftId, right: rightId });
    setCombo(0);
    setMistakes((value) => value + 1);
    setReviewIds((current) => current.includes(leftId) ? current : [...current, leftId]);
    wrongTimer.current = window.setTimeout(() => {
      setWrong(null);
      setSelectedLeft(null);
      setSelectedRight(null);
    }, WRONG_FLASH_MS);
  }

  function pickLeft(id: string) {
    if (wrong || matchedIds.includes(id)) return;
    setSelectedLeft((current) => current === id ? null : id);
    if (selectedRight) evaluate(id, selectedRight);
  }

  function pickRight(id: string) {
    if (wrong || matchedIds.includes(id)) return;
    setSelectedRight((current) => current === id ? null : id);
    if (selectedLeft) evaluate(selectedLeft, id);
  }

  function buttonClass(isMatched: boolean, isSelected: boolean, isWrong: boolean) {
    const base = "flex min-h-[56px] w-full min-w-0 items-center justify-center rounded-2xl border-2 px-2 py-2 text-center leading-snug transition-all [overflow-wrap:anywhere] active:scale-[0.98] sm:px-3";
    if (isMatched) return `${base} pointer-events-none scale-95 border-emerald-500/20 bg-emerald-500/10 text-emerald-600/50 dark:text-emerald-400/40`;
    if (isWrong) return `${base} border-red-500 bg-red-500/20 text-red-700 dark:text-red-300`;
    if (isSelected) return `${base} border-primary bg-primary/15 text-primary shadow-sm`;
    return `${base} border-border bg-card text-foreground hover:border-primary/40 hover:bg-muted/40`;
  }

  function renderColumn(items: MusicDuelTerm[], side: "left" | "right") {
    return items.map((item) => {
      const selected = side === "left" ? selectedLeft : selectedRight;
      return (
        <button
          key={item.id}
          type="button"
          disabled={matchedIds.includes(item.id)}
          aria-pressed={selected === item.id}
          lang={side === "left" ? "it" : language}
          onClick={() => (side === "left" ? pickLeft(item.id) : pickRight(item.id))}
          className={`${buttonClass(matchedIds.includes(item.id), selected === item.id, wrong?.[side] === item.id)} ${side === "left" ? "text-sm font-bold" : "text-xs font-medium sm:text-sm"}`}
        >
          {side === "left" ? item.italian : item.translations[language]}
        </button>
      );
    });
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <div className="space-y-3 rounded-2xl border border-border bg-card px-3 py-3 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="font-semibold">{labels.count(MUSIC_DUEL_TERMS.length)}</p>
          <span role="status" className="text-muted-foreground">{labels.matched}: {matchedIds.length}/{round.left.length}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-amber-500">
            <Flame className="h-4 w-4 fill-amber-500" aria-hidden="true" />
            {combo}x {labels.combo}
          </span>
          <span className="flex items-center gap-1.5 text-muted-foreground" role="timer">
            <Timer className="h-4 w-4" aria-hidden="true" />
            {seconds}{labels.seconds}
          </span>
        </div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:flex sm:flex-wrap">
          <div className="min-w-0">
            <label htmlFor="duel-category" className="mb-1 block text-xs text-muted-foreground">{labels.category}</label>
            <select id="duel-category" value={category}
              onChange={(event) => startRound(event.target.value as MusicDuelTopic, size)}
              className="min-h-11 w-full min-w-0 max-w-full rounded-xl border border-border bg-background px-2 py-1.5 text-base font-medium sm:text-sm">
              <option value="Visi">{labels.all}</option>
              <option value="Līdzīgi">{labels.similar}</option>
              {MUSIC_DUEL_CATEGORIES.map((name) => (
                <option key={name} value={name}>{labels.categories[name]}</option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="duel-size" className="mb-1 block text-xs text-muted-foreground">{labels.pairs}</label>
            <select id="duel-size" value={size}
              onChange={(event) => startRound(category, Number(event.target.value) as MusicDuelPairCount)}
              className="min-h-11 w-full rounded-xl border border-border bg-background px-2 text-base font-medium sm:text-sm">
              {MUSIC_DUEL_PAIR_COUNTS.map((count) => <option key={count} value={count}>{count}</option>)}
            </select>
          </div>
          <button type="button" onClick={() => startRound(category, size)}
            className="col-span-2 flex min-h-11 w-fit items-center gap-1.5 rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-xs font-medium hover:bg-muted">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.newRound}
          </button>
        </div>
        {category === "Līdzīgi" && <p className="text-sm text-muted-foreground">{labels.guidance}</p>}
      </div>

      {isDone ? (
        <div className="flex flex-col items-center justify-center space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center">
          <Trophy className="h-12 w-12 text-amber-500" aria-hidden="true" />
          <h3 className="text-xl font-bold text-foreground">{labels.doneIn} {seconds}</h3>
          <p className="text-sm text-muted-foreground">
            {mistakes === 0 ? labels.perfect : `${labels.mistakes} ${mistakes}`}
          </p>
          {reviewIds.length > 0 && (
            <section aria-label={labels.revision} className="w-full space-y-2 rounded-xl border border-border bg-background p-3 text-left">
              <h4 className="text-sm font-semibold">{labels.revision}</h4>
              <ul className="space-y-1 text-sm">
                {round.left.filter(({ id }) => reviewIds.includes(id)).map((item) => (
                  <li key={item.id}><strong lang="it">{item.italian}</strong>: {item.translations[language]}</li>
                ))}
              </ul>
            </section>
          )}
          <button
            type="button"
            onClick={() => startRound(category, size)}
            className="mt-2 min-h-[48px] rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-95"
          >
            {labels.next}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2.5 sm:grid-cols-2 sm:gap-4">
          <div role="group" aria-label={labels.italian} className="min-w-0 space-y-2">
            <div className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{labels.italian}</div>
            {renderColumn(round.left, "left")}
          </div>
          <div role="group" aria-label={labels.translation} className="min-w-0 space-y-2">
            <div className="px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{labels.translation}</div>
            {renderColumn(round.right, "right")}
          </div>
        </div>
      )}
    </div>
  );
}
