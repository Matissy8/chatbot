"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppSession } from "@/components/providers/app-provider";
import { fetchJson } from "@/lib/fetch-json";
import { additionalFlashcards } from "@/lib/flashcard-expansion";
import { flashcards, type FlashcardId } from "@/lib/music-learning-data";
import TermDuel from "@/components/learning/TermDuel";
import { translate, type Language } from "@/lib/i18n";

const FLIP_DURATION_MS = 500;

type CardProgress = { known_count: number; review_count: number };
type ProgressResult = { progress: { card_id: string; known_count: number; review_count: number }[] };

const TAB_LABELS: Record<"cards" | "duel", Record<Language, string>> = {
  cards: { lv: "Kartītes", en: "Flashcards", ru: "Карточки" },
  duel: { lv: "Terminu duelis", en: "Term duel", ru: "Дуэль терминов" },
};

export default function FlashcardsPage() {
  const { language } = useAppSession();
  const [tab, setTab] = useState<"cards" | "duel">("cards");
  const tabButtons = useRef<Partial<Record<"cards" | "duel", HTMLButtonElement | null>>>({});

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label={translate(language, "Mūzikas kartītes")} className="mx-auto flex w-full max-w-3xl gap-2 rounded-2xl border border-border bg-card p-1.5">
        {(["cards", "duel"] as const).map((key) => (
          <button
            key={key}
            type="button"
            ref={(node) => { tabButtons.current[key] = node; }}
            role="tab"
            id={`flashcard-tab-${key}`}
            tabIndex={tab === key ? 0 : -1}
            aria-controls="flashcard-practice-panel"
            aria-selected={tab === key}
            onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? "cards" : event.key === "End" ? "duel" : key === "cards" ? "duel" : "cards";
              setTab(next);
              tabButtons.current[next]?.focus();
            }}
            onClick={() => setTab(key)}
            className={`min-h-[44px] flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {TAB_LABELS[key][language]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="flashcard-practice-panel" aria-labelledby={`flashcard-tab-${tab}`}>
        {tab === "cards" ? <FlashcardsDeck /> : <TermDuel language={language} />}
      </div>
    </div>
  );
}

type Flashcard = (typeof flashcards)[number];
const FLASHCARD_CATEGORIES = [...new Set(flashcards.map((item) => item.category))].sort((a, b) => a.localeCompare(b, "lv"));
const NEW_FLASHCARD_IDS = new Set<string>(additionalFlashcards.map(({ id }) => id));

const DECK_LABELS = {
  lv: { category: "Kartīšu tēma", all: "Visas tēmas", shuffle: "Sajaukt kartītes", saveFailed: "Šis vērtējums nav saglabāts profilā. Vari mēģināt vēlreiz vai turpināt bez saglabāšanas.", skipSave: "Turpināt bez saglabāšanas", contentLanguage: "", guest: "Viesa režīmā vari trenēties ar visu katalogu. Kartīšu rezultāti profilā netiek saglabāti." },
  en: { category: "Flashcard topic", all: "All topics", shuffle: "Shuffle flashcards", saveFailed: "This review was not saved to your profile. You can try again or continue without saving.", skipSave: "Continue without saving", contentLanguage: "This new flashcard is in Latvian.", guest: "The complete catalog is available to guests. Flashcard results are not saved to a profile." },
  ru: { category: "Тема карточек", all: "Все темы", shuffle: "Перемешать карточки", saveFailed: "Результат не сохранён в профиле. Можно повторить попытку или продолжить без сохранения.", skipSave: "Продолжить без сохранения", contentLanguage: "Эта новая карточка на латышском языке.", guest: "Гостям доступен весь каталог. Результаты карточек не сохраняются в профиле." },
} satisfies Record<Language, Record<string, string>>;

function shuffledDeck(cards: readonly Flashcard[]): Flashcard[] {
  const result = [...cards];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function FlashcardsDeck() {
  const { refreshSession, session, language } = useAppSession();
  const tr = (text: string) => translate(language, text);
  const labels = DECK_LABELS[language];
  const [category, setCategory] = useState("");
  const [order, setOrder] = useState<Flashcard[] | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState<Partial<Record<FlashcardId, CardProgress>>>({});
  const [loading, setLoading] = useState(() => !session?.isGuest);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  const filtered = category ? flashcards.filter((item) => item.category === category) : flashcards;
  const deck = order ?? filtered;
  const isComplete = index >= deck.length;
  const card = deck[Math.min(index, deck.length - 1)];
  const totalKnown = Object.values(progress).reduce((total, item) => total + (item?.known_count ?? 0), 0);
  const totalReview = Object.values(progress).reduce((total, item) => total + (item?.review_count ?? 0), 0);
  const completedReviews = totalKnown + totalReview;

  useEffect(() => {
    if (session?.isGuest) return;
    let active = true;
    void fetchJson<ProgressResult>("/api/learning/flashcards").then((result) => {
      if (!active) return;
      setProgress(Object.fromEntries(result.progress.map((item) => [item.card_id, {
        known_count: item.known_count,
        review_count: item.review_count,
      }])) as Partial<Record<FlashcardId, CardProgress>>);
    }).catch((cause: unknown) => {
      if (active) setError(translate(language, cause instanceof Error ? cause.message : "Neizdevās ielādēt kartīšu progresu."));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [session?.isGuest, language]);

  function moveTo(next: number) {
    if (saving) return;
    if (saveFailed) setError("");
    setSaveFailed(false);
    if (!flipped) {
      setIndex(next);
      return;
    }
    setSaving(true);
    setFlipped(false);
    window.setTimeout(() => {
      setIndex(next);
      setSaving(false);
    }, FLIP_DURATION_MS);
  }

  async function rateCard(knew: boolean) {
    if (saving || isComplete) return;
    setSaving(true);
    setError("");
    setSaveFailed(false);
    try {
      if (session?.isGuest) {
        setProgress((current) => ({
          ...current,
          [card.id]: {
            known_count: (current[card.id]?.known_count ?? 0) + (knew ? 1 : 0),
            review_count: (current[card.id]?.review_count ?? 0) + (knew ? 0 : 1),
          },
        }));
      } else {
        const result = await fetchJson<CardProgress>("/api/learning/flashcards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cardId: card.id, knew }),
        });
        setProgress((current) => ({ ...current, [card.id]: result }));
        void refreshSession().catch((cause: unknown) => console.error("Unable to refresh flashcard activity:", cause));
      }
      // Let the card turn back to its front before the next card's back face can show through.
      setFlipped(false);
      await new Promise((resolve) => window.setTimeout(resolve, FLIP_DURATION_MS));
      setIndex((current) => current + 1);
    } catch (cause) {
      setError(tr(cause instanceof Error ? cause.message : "Neizdevās saglabāt kartītes progresu."));
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  const controls = (
    <div className="flex flex-wrap items-end gap-3">
      <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
        <span>{labels.category}</span>
        <select
          value={category}
          disabled={saving}
          onChange={(event) => {
            setCategory(event.target.value);
            setOrder(null);
            setIndex(0);
            setFlipped(false);
            setError("");
            setSaveFailed(false);
          }}
          className="min-h-[44px] max-w-full rounded-xl border border-border bg-background px-2 text-base sm:text-sm"
        >
          <option value="">{labels.all} ({flashcards.length})</option>
          {FLASHCARD_CATEGORIES.map((item) => <option key={item} value={item}>{tr(item)}</option>)}
        </select>
      </label>
      <Button type="button" variant="outline" disabled={saving || deck.length < 2}
        className="min-h-[44px]"
        onClick={() => {
          setOrder(shuffledDeck(filtered));
          setIndex(0);
          setFlipped(false);
          setError("");
          setSaveFailed(false);
        }}
      >{labels.shuffle}</Button>
    </div>
  );

  if (isComplete) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <BookOpen className="h-10 w-10 text-primary" aria-hidden="true" />
        <h1 className="text-2xl font-bold">{tr("Visas kartītes atkārtotas! 🎉")}</h1>
        <p className="text-sm text-muted-foreground">{tr("Atkārtojumu kopā")}: {completedReviews}</p>
        {controls}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        <Button type="button" onClick={() => { setIndex(0); setFlipped(false); setError(""); }}>
          {tr("Sākt vēlreiz")}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <header>
        <p className="text-sm font-medium text-muted-foreground">{tr("Mūzikas teorijas atkārtošana")}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{tr("Mūzikas kartītes")}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {tr("Atceries itāļu mūzikas terminus, intervālus un akordus. Apgriez kartīti un atzīmē, vai atbildi zināji.")}
        </p>
      </header>

      {controls}
      {session?.isGuest && <p className="text-sm text-muted-foreground">{labels.guest}</p>}

      <Card className="overflow-visible border-border shadow-sm">
        <CardContent className="space-y-5 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4" />{tr(card.category)}</span>
            <span>{tr("Kartīte")} {index + 1} / {deck.length}</span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((value) => !value)}
            disabled={saving}
            aria-pressed={flipped}
            aria-label={tr(flipped ? "Rādīt jautājumu" : "Apgriezt kartīti un rādīt atbildi")}
            aria-describedby={flipped ? "flashcard-answer" : "flashcard-question"}
            className="group w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="[perspective:1000px]">
              <div
                className={`grid min-h-72 transition-transform duration-500 motion-reduce:transition-none [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}
              >
                <div aria-hidden={flipped} className="col-start-1 row-start-1 flex min-w-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-6 text-center text-white shadow-md [backface-visibility:hidden]">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-100">{tr("Ko nozīmē?")}</span>
                  <h2 id="flashcard-question" className="mt-4 text-2xl font-bold leading-tight break-words [overflow-wrap:anywhere] sm:text-4xl">{tr(card.term)}</h2>
                  <p className="mt-4 text-sm text-indigo-100">{tr("Noklikšķini, lai apgrieztu kartīti.")}</p>
                </div>
                <div aria-hidden={!flipped} className="col-start-1 row-start-1 flex min-w-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-indigo-950 p-6 text-center text-white shadow-md [transform:rotateY(180deg)] [backface-visibility:hidden]">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">{tr("Atbilde")}</span>
                  <h3 id="flashcard-answer" className="mt-3 text-lg leading-snug break-words font-bold [overflow-wrap:anywhere] sm:mt-4 sm:text-2xl">{tr(card.definition)}</h3>
                  {card.example && <p className="mt-3 max-w-lg text-sm text-indigo-100">{tr(card.example)}</p>}
                </div>
              </div>
            </div>
          </button>

          {language !== "lv" && NEW_FLASHCARD_IDS.has(card.id) && <p className="text-sm text-muted-foreground">{labels.contentLanguage}</p>}

          {flipped && (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => void rateCard(false)} disabled={saving} className="h-14 gap-2 border-rose-500/50 bg-rose-500/10 text-base text-rose-700 hover:bg-rose-500/20 dark:text-rose-300 md:h-11 md:text-sm">
                <RotateCcw className="h-4 w-4" /> {tr("Mācos vēl")}
              </Button>
              <Button onClick={() => void rateCard(true)} disabled={saving} className="h-14 gap-2 bg-emerald-600 text-base text-white hover:bg-emerald-700 md:h-11 md:text-sm">
                {tr("Zināju")} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {error && <p className="text-sm text-destructive" role="alert">{error}{saveFailed ? ` ${labels.saveFailed}` : ""}</p>}
          {saveFailed && <Button type="button" variant="outline" onClick={() => moveTo(index + 1)}>{labels.skipSave}</Button>}
          {loading && <p className="text-sm text-muted-foreground" role="status">{tr("Ielādē progresu…")}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
            <span>{tr("Zināju")}: {totalKnown} · {tr("Mācos vēl")}: {totalReview}</span>
            <span>{tr("Atkārtojumu kopā")}: {completedReviews}</span>
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" size="sm" disabled={saving || index === 0} onClick={() => moveTo(Math.max(0, index - 1))}>
              <ArrowLeft className="mr-1 h-4 w-4" /> {tr("Iepriekšējā")}
            </Button>
            <Button variant="ghost" size="sm" disabled={saving || index === deck.length - 1} onClick={() => moveTo(Math.min(deck.length - 1, index + 1))}>
              {tr("Nākamā")} <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
