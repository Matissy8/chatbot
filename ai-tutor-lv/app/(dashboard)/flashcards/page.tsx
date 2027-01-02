"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppSession } from "@/components/providers/app-provider";
import { fetchJson } from "@/lib/fetch-json";
import { flashcards, type Flashcard } from "@/lib/flashcards-catalog";
import { localizedFlashcard, flashcardCountLabel } from "@/lib/flashcard-localization";
import { cardsInChapter, flashcardChapters, flashcardTopicLabel, type FlashcardSelection } from "@/lib/flashcard-chapters";
import TermDuel from "@/components/learning/TermDuel";
import { FlashcardLookup, FlashcardSearchBox } from "@/components/learning/FlashcardLookup";
import { glossaryEntries, localizedGlossary, normalizeMusicSearch, searchMusicCards } from "@/lib/flashcard-glossary";
import { translate, type Language } from "@/lib/i18n";


type CardProgress = { known_count: number; review_count: number };
type ProgressResult = { progress: { card_id: string; known_count: number; review_count: number }[] };

const TABS = ["cards", "glossary", "duel"] as const;
type FlashcardsTab = (typeof TABS)[number];
type DeckTab = Exclude<FlashcardsTab, "duel">;
const TAB_LABELS: Record<FlashcardsTab, Record<Language, string>> = {
  cards: { lv: "Kartītes", en: "Flashcards", ru: "Карточки" },
  glossary: { lv: "Vārdnīca", en: "Glossary", ru: "Словарь" },
  duel: { lv: "Terminu duelis", en: "Term duel", ru: "Дуэль терминов" },
};

export default function FlashcardsPage() {
  const { language } = useAppSession();
  const [tab, setTab] = useState<FlashcardsTab>("cards");
  const tabButtons = useRef<Partial<Record<FlashcardsTab, HTMLButtonElement | null>>>({});

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label={translate(language, "Mūzikas kartītes")} className="mx-auto flex w-full max-w-3xl gap-1 rounded-2xl border border-border bg-card p-1.5 sm:gap-2">
        {TABS.map((key, index) => (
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
              const direction = event.key === "ArrowRight" ? 1 : -1;
              const next = event.key === "Home" ? TABS[0] : event.key === "End" ? TABS[TABS.length - 1]
                : TABS[(index + direction + TABS.length) % TABS.length];
              setTab(next);
              tabButtons.current[next]?.focus();
            }}
            onClick={() => setTab(key)}
            className={`min-h-11 min-w-0 flex-1 rounded-xl px-1.5 py-2 text-xs font-semibold leading-tight transition [overflow-wrap:anywhere] sm:px-4 sm:text-sm ${
              tab === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {TAB_LABELS[key][language]}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="flashcard-practice-panel" aria-labelledby={`flashcard-tab-${tab}`}>
        {tab === "duel" ? <TermDuel language={language} /> : <FlashcardsDeck mode={tab} onView={setTab} />}
      </div>
    </div>
  );
}

const BATCH_SIZE = 20;
type Progress = Partial<Record<string, CardProgress>>;
type DeckSelection = {
  chapter: FlashcardSelection; category: string; batch: number; shuffled: Flashcard[] | null;
  results?: { title: string; cards: Flashcard[]; returnTo: DeckTab; glossaryId?: string };
};

const copy = {
  lv: {
    chapters: "Mācību nodaļas", choose: "Izvēlies nodaļu un mācies pa 20 kartītēm reizē.",
    cards: "kartītes", explored: "izmēģinātas", mixed: "Jauktais treniņš", back: "Visas nodaļas",
    topic: "Tēma", allTopics: "Visas tēmas", batch: "Komplekts", shuffle: "Sajaukt kartītes",
    prompt: "Jautājums", finished: "Komplekts pabeigts", nextBatch: "Nākamais komplekts",
    restart: "Atkārtot šo komplektu", saveFailed: "Vērtējums nav saglabāts profilā. Vari mēģināt vēlreiz vai turpināt bez saglabāšanas.",
    skipSave: "Turpināt bez saglabāšanas", contentLanguage: "", notation: "", related: "Saistītās kartītes", guest: "Viesa režīmā kartīšu rezultāti profilā netiek saglabāti.",
    position: "Kartīte", searchBack: "Atpakaļ pie meklējuma", glossaryIntro: "Atrodi nozīmi, piemēru un kartītes, ar kurām trenēties.",
  },
  en: {
    chapters: "Study chapters", choose: "Choose a chapter and practise 20 cards at a time.",
    cards: "cards", explored: "practised", mixed: "Mixed practice", back: "All chapters",
    topic: "Topic", allTopics: "All topics", batch: "Set", shuffle: "Shuffle",
    prompt: "Question", finished: "Set complete", nextBatch: "Next set",
    restart: "Repeat this set", saveFailed: "This review was not saved to your profile. You can try again or continue without saving.",
    skipSave: "Continue without saving", contentLanguage: "Translation unavailable for this card.", notation: "Examples retain Latvian school letter notation: H = B natural, B = B-flat; Cis = C-sharp, Es = E-flat.", related: "Related cards", guest: "Guest results are not saved to a profile.",
    position: "Card", searchBack: "Back to search", glossaryIntro: "Look up a definition, see an example and find relevant practice cards.",
  },
  ru: {
    chapters: "Учебные разделы", choose: "Выбери раздел и учи по 20 карточек за раз.",
    cards: "карточек", explored: "изучено", mixed: "Смешанная тренировка", back: "Все разделы",
    topic: "Тема", allTopics: "Все темы", batch: "Набор", shuffle: "Перемешать",
    prompt: "Вопрос", finished: "Набор завершён", nextBatch: "Следующий набор",
    restart: "Повторить набор", saveFailed: "Оценка не сохранена. Можно повторить попытку или продолжить без сохранения.",
    skipSave: "Продолжить без сохранения", contentLanguage: "Перевод этой карточки пока недоступен.", notation: "В примерах сохранена латвийская буквенная нотация: H — си, B — си-бемоль; Cis — до-диез, Es — ми-бемоль.", related: "Связанные карточки", guest: "В гостевом режиме результаты не сохраняются в профиле.",
    position: "Карточка", searchBack: "Назад к поиску", glossaryIntro: "Найди определение, пример и карточки для тренировки.",
  },
} satisfies Record<Language, Record<string, string>>;

function shuffledDeck(cards: readonly Flashcard[]) {
  const result = [...cards];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function FlashcardsDeck({ mode, onView }: { mode: DeckTab; onView: (view: DeckTab) => void }) {
  const { refreshSession, session, language } = useAppSession();
  const tr = (message: string) => translate(language, message);
  const labels = copy[language];
  const [selection, setSelection] = useState<DeckSelection | null>(null);
  const [query, setQuery] = useState("");
  const searching = Boolean(normalizeMusicSearch(query));
  const results = useMemo(() => searchMusicCards(query,language), [query,language]);
  const dictionary = mode === "glossary";
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState<Progress>({});
  const [loading, setLoading] = useState(() => !session?.isGuest);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [saveFailed, setSaveFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const pending = useRef(false);
  const focusHeading = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const chapterId = selection?.chapter;
  const targeted = selection?.results;
  const category = selection?.category ?? "";
  const chapter = flashcardChapters.find(({ id }) => id === chapterId);
  const chapterCards = useMemo(() => targeted?.cards ?? (chapterId ? cardsInChapter(chapterId) : []), [chapterId, targeted]);
  const categories = useMemo(() => [...new Set(chapterCards.map((item) => item.category))]
    .sort((a, b) => a.localeCompare(b, "lv")), [chapterCards]);
  const filtered = useMemo(() => category ? chapterCards.filter((item) => item.category === category) : chapterCards, [category, chapterCards]);
  const order = selection?.shuffled ?? filtered;
  const batch = selection?.batch ?? 0;
  const numBatches = Math.ceil(order.length / BATCH_SIZE);
  const deck = order.slice(batch * BATCH_SIZE, (batch + 1) * BATCH_SIZE);
  const card = deck[index];
  const localized = card ? localizedFlashcard(card,language) : null;
  const complete = Boolean(selection && !card);
  const summary = Object.values(progress).reduce((total, item) => {
    if (item) { total.known += item.known_count; total.review += item.review_count; }
    return total;
  }, { known: 0, review: 0 });

  useEffect(() => {
    if (session?.isGuest) return;
    let active = true;
    const controller = new AbortController();
    void fetchJson<ProgressResult>("/api/learning/flashcards", { signal: controller.signal }).then((result) => {
      if (!active) return;
      setProgress(Object.fromEntries(result.progress.map(({ card_id, known_count, review_count }) => [
        card_id, { known_count, review_count },
      ])));
      setLoadError("");
    }).catch((cause: unknown) => {
      if (active) setLoadError(cause instanceof Error ? cause.message : "Neizdevās ielādēt kartīšu progresu.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; controller.abort(); };
  }, [session?.id, session?.isGuest, loadAttempt]);

  useEffect(() => {
    if (focusHeading.current) {
      focusHeading.current = false;
      heading.current?.focus();
    }
  }, [chapterId, batch, complete, mode, targeted]);

  function changeDeck(next: DeckSelection | null, focus = false) {
    if (pending.current) return;
    focusHeading.current = focus;
    setSelection(next);
    setIndex(0);
    setFlipped(false);
    setError("");
    setSaveFailed(false);
  }

  function start(next: FlashcardSelection) {
    changeDeck({ chapter: next, category: "", batch: 0, shuffled: next === "all" ? shuffledDeck(flashcards) : null }, true);
  }

  function practiceResults(title: string, cards: Flashcard[], glossaryId?: string) {
    if (pending.current || !cards.length) return;
    changeDeck({ chapter: "all", category: "", batch: 0, shuffled: null, results: { title, cards, returnTo: mode, glossaryId } }, true);
    onView("cards");
  }

  function goBack() {
    if (pending.current) return;
    changeDeck(null, true);
    if (targeted) onView(targeted.returnTo);
  }

  function moveTo(next: number) {
    if (pending.current) return;
    setError("");
    setSaveFailed(false);
    setFlipped(false);
    if (next >= deck.length) focusHeading.current = true;
    setIndex(next);
  }

  async function rateCard(knew: boolean) {
    if (!card || loading || pending.current) return;
    pending.current = true;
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
        void refreshSession();
      }
      setFlipped(false);
      if (index + 1 >= deck.length) focusHeading.current = true;
      setIndex(index + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Neizdevās saglabāt kartītes progresu.");
      setSaveFailed(true);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  function triedCount(cards: readonly Flashcard[]) {
    return cards.reduce((sum, item) => {
      const row = progress[item.id];
      return sum + (row && row.known_count + row.review_count > 0 ? 1 : 0);
    }, 0);
  }

  const progressState = (
    <>
      {session?.isGuest && <p className="text-sm text-muted-foreground">{labels.guest}</p>}
      {loading && <p className="text-sm text-muted-foreground" role="status">{tr("Ielādē progresu…")}</p>}
      {loadError && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-destructive">
          <p role="status">{tr(loadError)}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => {
            if (pending.current) return;
            setLoading(true);
            setLoadError("");
            setLoadAttempt((attempt) => attempt + 1);
          }}>{tr("Mēģināt vēlreiz")}</Button>
        </div>
      )}
    </>
  );

  if (!selection || dictionary) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <header className="space-y-2">
          {!dictionary && <p className="text-sm font-medium text-muted-foreground">{flashcards.length.toLocaleString(language === "lv" ? "lv-LV" : language)} {flashcardCountLabel(flashcards.length,language,"cards")} · {flashcardChapters.length} {flashcardCountLabel(flashcardChapters.length,language,"chapters")}</p>}
          <h1 ref={heading} tabIndex={-1} className="text-3xl font-bold tracking-tight">{dictionary ? TAB_LABELS.glossary[language] : tr("Mūzikas kartītes")}</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">{dictionary ? labels.glossaryIntro : labels.choose}</p>
        </header>
        <FlashcardSearchBox query={query} onChange={setQuery} language={language} showSuggestions={dictionary} />
        {dictionary || searching ? (
          <FlashcardLookup key={query} language={language} query={query} result={results} dictionary={dictionary} onPractice={practiceResults} />
        ) : <>
        {progressState}
        <section aria-label={labels.chapters} className="grid gap-3 sm:grid-cols-2">
          {flashcardChapters.map((item, position) => {
            const cards = cardsInChapter(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => start(item.id)}
                className="group flex min-h-28 min-w-0 items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-bold text-primary">{position + 1}</span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block font-semibold leading-snug">{item.label[language]}</span>
                  <span className="block text-xs leading-relaxed text-muted-foreground">{item.detail[language]}</span>
                  <span className="block text-xs text-muted-foreground">{cards.length} {flashcardCountLabel(cards.length,language,"cards")}{!loading && !loadError && triedCount(cards) > 0 && ` · ${triedCount(cards)}/${cards.length} ${labels.explored}`}</span>
                </span>
                <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-primary" />
              </button>
            );
          })}
        </section>
        <Button type="button" variant="outline" onClick={() => start("all")} className="gap-2">
          <Shuffle aria-hidden="true" className="size-4" /> {labels.mixed}
        </Button>
        </>}
      </div>
    );
  }

  const targetEntry = targeted?.glossaryId ? glossaryEntries.find(e=>e.id===targeted.glossaryId) : undefined;
  const chapterTitle = targeted ? (targetEntry ? localizedGlossary(targetEntry,language).term : labels.related) : chapter?.label[language] ?? labels.mixed;
  const controls = !targeted || filtered.length > 1 ? (
    <div className="flex flex-wrap items-end gap-3">
      {!targeted && categories.length > 1 && (
        <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm font-medium">
          <span>{labels.topic}</span>
          <select
            value={category}
            disabled={saving}
            onChange={(event) => changeDeck({ ...selection, category: event.target.value, batch: 0, shuffled: null })}
            className="min-h-11 max-w-full rounded-xl border border-border bg-background px-2 text-base sm:text-sm"
          >
            <option value="">{labels.allTopics} ({chapterCards.length})</option>
            {categories.map((item) => <option key={item} value={item}>{flashcardTopicLabel(item, language)}</option>)}
          </select>
        </label>
      )}
      <label className="flex min-w-0 max-w-full flex-col gap-1 text-sm font-medium">
        <span>{labels.batch}</span>
        <select
          value={batch}
          disabled={saving}
          onChange={(event) => changeDeck({ ...selection, batch: Number(event.target.value) })}
          className="min-h-11 max-w-full rounded-xl border border-border bg-background px-2 text-base sm:text-sm"
        >
          {Array.from({ length: numBatches }, (_, value) => (
            <option key={value} value={value}>{value + 1} / {numBatches} ({value * BATCH_SIZE + 1}–{Math.min(order.length, (value + 1) * BATCH_SIZE)})</option>
          ))}
        </select>
      </label>
      <Button type="button" variant="outline" disabled={saving || filtered.length < 2}
        className="min-h-11 gap-2"
        onClick={() => changeDeck({ ...selection, batch: 0, shuffled: shuffledDeck(filtered) })}
      >
        <Shuffle aria-hidden="true" className="size-4" /> {labels.shuffle}
      </Button>
    </div>
  ) : null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <Button type="button" variant="ghost" disabled={saving} onClick={goBack} className="-ml-2 gap-2">
        <ArrowLeft className="size-4" aria-hidden="true" /> {targeted ? labels.searchBack : labels.back}
      </Button>
      <header className="space-y-1">
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight sm:text-3xl">
          {complete ? labels.finished : chapterTitle}
        </h1>
        {complete && <p className="text-sm text-muted-foreground">{chapterTitle}</p>}
      </header>
      {progressState}
      {labels.notation && <p className="text-xs text-muted-foreground">{labels.notation}</p>}
      {controls}
      {!card || !localized ? (
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm" aria-label={labels.finished}>
          <div className="flex flex-wrap gap-2">
            {batch + 1 < numBatches && (
              <Button type="button" onClick={() => changeDeck({ ...selection, batch: batch + 1 }, true)}>{labels.nextBatch}</Button>
            )}
            <Button type="button" variant="outline" onClick={() => changeDeck(selection, true)}>{labels.restart}</Button>
          </div>
          <p className="text-sm text-muted-foreground">{tr("Atkārtojumu kopā")}: {summary.known + summary.review}</p>
        </section>
      ) : (
        <Card className="border-border shadow-sm">
          <CardContent className="space-y-4 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2"><BookOpen aria-hidden="true" className="size-4" />{flashcardTopicLabel(card.category, language)}</span>
              <span aria-live={flipped ? "off" : "polite"}>{labels.position} {index + 1} / {deck.length}</span>
            </div>
            <button type="button" onClick={() => setFlipped((value) => !value)} disabled={saving}
              aria-pressed={flipped} aria-label={tr(flipped ? "Rādīt jautājumu" : "Apgriezt kartīti un rādīt atbildi")}
              aria-describedby={flipped ? "flashcard-answer" : "flashcard-question"}
              className="group w-full rounded-2xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <div className="[perspective:1000px]" lang={localized.language}>
                <div key={card.id} className={`grid min-h-56 transition-transform duration-300 motion-reduce:transition-none [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
                  <div aria-hidden={flipped} className="col-start-1 row-start-1 flex min-w-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-5 text-center text-white [backface-visibility:hidden] sm:p-6">
                    <span className="text-xs font-semibold uppercase tracking-wide text-indigo-100" lang={language}>{labels.prompt}</span>
                    <h2 id="flashcard-question" className="mt-3 text-xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-3xl">{localized.term}</h2>
                    <p className="mt-3 text-sm text-indigo-100" lang={language}>{tr("Noklikšķini, lai apgrieztu kartīti.")}</p>
                  </div>
                  <div aria-hidden={!flipped} className="col-start-1 row-start-1 flex min-w-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-indigo-950 p-5 text-center text-white [transform:rotateY(180deg)] [backface-visibility:hidden] sm:p-6">
                    <span className="text-xs font-semibold uppercase tracking-wide text-indigo-200" lang={language}>{tr("Atbilde")}</span>
                    <h3 id="flashcard-answer" className="mt-3 text-lg leading-snug font-bold [overflow-wrap:anywhere] sm:text-2xl">{localized.definition}</h3>
                    {card.example && <p className="mt-3 max-w-lg text-sm text-indigo-100">{localized.example}</p>}
                  </div>
                </div>
              </div>
            </button>
            {!localized.complete && <p className="text-xs text-muted-foreground">{labels.contentLanguage}</p>}
            {flipped && (
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={() => void rateCard(false)} disabled={saving || loading} className="min-h-11 gap-2">
                  <RotateCcw className="size-4" aria-hidden="true" /> {tr("Mācos vēl")}
                </Button>
                <Button onClick={() => void rateCard(true)} disabled={saving || loading} className="min-h-11 gap-2">
                  {tr("Zināju")} <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
              </div>
            )}
            {error && <p className="text-sm text-destructive" role="alert">{tr(error)}{saveFailed ? ` ${labels.saveFailed}` : ""}</p>}
            {saveFailed && <Button type="button" variant="outline" onClick={() => moveTo(index + 1)}>{labels.skipSave}</Button>}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span>{tr("Zināju")}: {summary.known} · {tr("Mācos vēl")}: {summary.review}</span>
              <span>{tr("Atkārtojumu kopā")}: {summary.known + summary.review}</span>
            </div>
            <div className="flex justify-between">
              <Button variant="ghost" size="sm" disabled={saving || index === 0} onClick={() => moveTo(index - 1)}>
                <ArrowLeft className="mr-1 size-4" aria-hidden="true" /> {tr("Iepriekšējā")}
              </Button>
              <Button variant="ghost" size="sm" disabled={saving || index === deck.length - 1} onClick={() => moveTo(index + 1)}>
                {tr("Nākamā")} <ArrowRight className="ml-1 size-4" aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
