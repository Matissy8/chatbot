"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { flashcardChapters, chapterForCategory, type FlashcardChapterId } from "@/lib/flashcard-chapters";
import { glossaryEntries, localizedGlossary, normalizeMusicSearch, searchMusicCards, type GlossaryEntry, type SearchResult } from "@/lib/flashcard-glossary";
import type { Flashcard } from "@/lib/flashcards-catalog";
import { localizedFlashcard } from "@/lib/flashcard-localization";
import type { Language } from "@/lib/i18n";

const copy = {
  lv: {
    search: "Meklēt terminu vai kartīti", placeholder: "Piemēram, pm4, sinkope vai allegro…",
    clear: "Notīrīt meklējumu", dictionary: "Terminu skaidrojumi", cards: "Saistītās kartītes",
    example: "Piemērs", practice: "Trenēt ar kartītēm", open: "Atvērt kartīti",
    browse: "Visas nodaļas", inChapter: "Nodaļa", more: "Rādīt vēl",
    noMatch: "Nekas netika atrasts. Pamēģini īsāku vārdu vai saīsinājumu.",
    noDefinition: "Atsevišķa termina skaidrojuma nav. Zemāk ir atbilstošie uzdevumi.",
    correction: "Pareizais saīsinājums ir pm4.", language: "",
    wordsCount: (n: number) => `Termini: ${n}`, cardsCount: (n: number) => `Kartītes: ${n}`,
  },
  en: {
    search: "Find a term or card", placeholder: "For example, pm4, syncopation or allegro…",
    clear: "Clear search", dictionary: "Definitions", cards: "Related cards",
    example: "Example", practice: "Practise with cards", open: "Open card",
    browse: "All chapters", inChapter: "Chapter", more: "Show more",
    noMatch: "No matches. Try a shorter word or an abbreviation.",
    noDefinition: "There is no standalone definition. See matching exercises below.",
    correction: "The Latvian abbreviation is pm4.", language: "Examples use Latvian school notation: H = B natural, B = B-flat.",
    wordsCount: (n: number) => `Terms: ${n}`, cardsCount: (n: number) => `Cards: ${n}`,
  },
  ru: {
    search: "Найти термин или карточку", placeholder: "Например, pm4, синкопа или allegro…",
    clear: "Очистить поиск", dictionary: "Определения", cards: "Связанные карточки",
    example: "Пример", practice: "Тренироваться с карточками", open: "Открыть карточку",
    browse: "Все разделы", inChapter: "Раздел", more: "Показать ещё",
    noMatch: "Ничего не найдено. Попробуй более короткое слово или сокращение.",
    noDefinition: "Отдельного определения нет. Подходящие упражнения показаны ниже.",
    correction: "Правильное латышское сокращение: pm4.", language: "В примерах используется латвийская буквенная нотация: H — си, B — си-бемоль.",
    wordsCount: (n: number) => `Термины: ${n}`, cardsCount: (n: number) => `Карточки: ${n}`,
  },
} satisfies Record<Language, unknown>;

const LIMIT = 8;
const popular = {lv:["pm4","Sinkope","Allegro","Kadence"],en:["pm4","Syncopation","Allegro","Cadence"],ru:["pm4","Синкопа","Allegro","Каденция"]} as const;
const topicLabel = (chapter: FlashcardChapterId | undefined, lang: Language) =>
  flashcardChapters.find(({ id }) => id === chapter)?.label[lang] ?? "";

export function FlashcardSearchBox({ query, onChange, language, showSuggestions }:
  { query: string; onChange: (q: string) => void; language: Language; showSuggestions: boolean }) {
  const labels = copy[language];
  const input = useRef<HTMLInputElement>(null);
  const clear = () => { onChange(""); input.current?.focus(); };
  return (
    <div role="search" aria-label={labels.search} className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5 shadow-sm sm:p-4">
      <label htmlFor="flashcard-search" className="block text-sm font-semibold">{labels.search}</label>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input ref={input} id="flashcard-search" type="search" value={query} autoComplete="off" maxLength={100}
          spellCheck={false} enterKeyHint="search" placeholder={labels.placeholder}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && query) { event.preventDefault(); clear(); }
          }}
          className="min-h-12 w-full min-w-0 rounded-xl border border-input bg-background py-2 pl-9 pr-12 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden" />
        {query && (
          <button type="button" onClick={clear} aria-label={labels.clear} title={labels.clear}
            className="absolute right-0.5 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      {showSuggestions && !query && (
        <div className="flex flex-wrap gap-2">
          {popular[language].map((term) => (
            <button type="button" key={term} onClick={() => { onChange(term); input.current?.focus(); }}
              className="inline-flex min-h-11 items-center rounded-full border border-border bg-muted/50 px-3 text-xs font-medium hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
              {term}
            </button>
          ))}
        </div>
      )}
      {labels.language && <p className="text-xs text-muted-foreground">{labels.language}</p>}
    </div>
  );
}

type Practice = (title: string, cards: Flashcard[], glossaryId?:string) => void;

// Cache small sets of precomputed term matches; only shown definitions need their practice link.
const practiceCache = new Map<string, Flashcard[]>();
function practiceFor(entry: GlossaryEntry,language:Language) {
  const cached = practiceCache.get(entry.id+":"+language);
  if (cached) return cached;
  const cards = searchMusicCards(entry.abbreviation ?? localizedGlossary(entry,language).term,language).cards
    .filter((card) => chapterForCategory(card.category) === entry.chapter || card.id === entry.cardId)
    .slice(0, 20);
  practiceCache.set(entry.id+":"+language, cards);
  return cards;
}

export function FlashcardLookup({ language, query, result, dictionary, onPractice }:
  { language: Language; query: string; result: SearchResult; dictionary: boolean; onPractice: Practice }) {
  const labels = copy[language];
  const [chapter, setChapter] = useState<FlashcardChapterId | "all">("all");
  const [termLimit, setTermLimit] = useState(LIMIT);
  const [cardLimit, setCardLimit] = useState(LIMIT);
  const searched = Boolean(normalizeMusicSearch(query));
  const terms = useMemo(() => searched ? result.terms.map(({ entry }) => entry)
    : glossaryEntries.filter((entry) => chapter === "all" || entry.chapter === chapter).sort((a,b)=>localizedGlossary(a,language).term.localeCompare(localizedGlossary(b,language).term,language)), [searched, result.terms, chapter,language]);
  const cards = searched ? result.cards : [];
  const legacyPm4 = normalizeMusicSearch(query).replaceAll(" ", "") === "sm4";

  return (
    <div className="space-y-5">
      {!searched && dictionary && (
        <div className="flex max-w-md flex-col gap-1 text-sm font-medium">
          <label htmlFor="glossary-chapter">{labels.inChapter}</label>
          <select id="glossary-chapter" value={chapter} onChange={(event) => { setChapter(event.target.value as typeof chapter); setTermLimit(LIMIT); }}
            className="min-h-11 min-w-0 rounded-xl border border-border bg-background px-2 text-base sm:text-sm">
            <option value="all">{labels.browse}</option>
            {flashcardChapters.map((item) => <option key={item.id} value={item.id}>{item.label[language]}</option>)}
          </select>
        </div>
      )}
      {searched && (
        <p role="status" className="text-sm text-muted-foreground">{labels.wordsCount(terms.length)} · {labels.cardsCount(cards.length)}</p>
      )}
      {searched && !terms.length && (
        <p className="rounded-2xl border border-border bg-muted/50 p-4 text-sm">
          {cards.length ? labels.noDefinition : labels.noMatch}
        </p>
      )}
      {terms.length > 0 && (
        <section aria-labelledby="flashcard-definition-heading" className="space-y-3">
          <h2 id="flashcard-definition-heading" className="text-lg font-semibold">{labels.dictionary}</h2>
          {legacyPm4 && <p className="text-sm font-medium text-primary">{labels.correction}</p>}
          <ul className="space-y-2.5">
            {terms.slice(0, termLimit).map((entry) => {
              const loc=localizedGlossary(entry,language);
              const practiceCards = practiceFor(entry,language);
              return (
                <li key={entry.id} className="rounded-2xl border border-border bg-card p-3.5 shadow-sm sm:p-4">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    {entry.abbreviation && <span className="rounded-md bg-primary/10 px-2 py-0.5 text-sm font-semibold text-primary">{entry.abbreviation}</span>}
                    <h3 lang={loc.language} className="text-base font-semibold [overflow-wrap:anywhere]">{loc.term}</h3>
                  </div>
                  <p lang={loc.language} className="mt-1 text-sm leading-relaxed [overflow-wrap:anywhere]">{loc.definition}</p>
                  {loc.example && <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><span className="font-medium">{labels.example}: </span><span lang={loc.language}>{loc.example}</span></p>}
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">{topicLabel(entry.chapter, language)}</p>
                    {practiceCards.length > 0 &&
                      <Button type="button" variant="outline" className="min-h-11 gap-2" onClick={() => onPractice(loc.term, practiceCards,entry.id)}>
                        <BookOpen className="size-4" aria-hidden="true" />{labels.practice}
                      </Button>}
                  </div>
                </li>
              );
            })}
          </ul>
          {termLimit < terms.length &&
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setTermLimit((n) => n + LIMIT)} aria-label={`${labels.more}: ${labels.dictionary}`}>
              {labels.more} ({terms.length - termLimit})
            </Button>}
        </section>
      )}
      {cards.length > 0 && (
        <section aria-labelledby="flashcard-result-heading" className="space-y-3">
          <h2 id="flashcard-result-heading" className="text-lg font-semibold">{labels.cards}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {cards.slice(0, cardLimit).map((card) => (
              <li key={card.id} className="min-w-0">
                <button type="button" onClick={() => onPractice(labels.cards, [card])}
                  className="group flex size-full min-h-16 min-w-0 items-center justify-between gap-2 rounded-xl border border-border bg-card p-3 text-left hover:border-primary focus-visible:outline-2 focus-visible:outline-ring">
                  <span className="min-w-0">
                    <span lang={localizedFlashcard(card,language).language} className="block text-sm font-medium [overflow-wrap:anywhere]">{localizedFlashcard(card,language).term}</span>
                    <span className="block text-xs text-muted-foreground">{topicLabel(chapterForCategory(card.category), language)} <span className="sr-only">· {labels.open}</span></span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {cardLimit < cards.length &&
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setCardLimit((n) => n + LIMIT)} aria-label={`${labels.more}: ${labels.cards}`}>
              {labels.more} ({cards.length - cardLimit})
            </Button>}
        </section>
      )}
    </div>
  );
}
