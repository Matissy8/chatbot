import { flashcards, type Flashcard } from "./flashcards-catalog";
import { chapterForCategory, flashcardChapters, type FlashcardChapterId } from "./flashcard-chapters";

export type GlossaryEntry = {
  id: string;
  term: string;
  abbreviation?: string;
  definition: string;
  example?: string;
  chapter: FlashcardChapterId;
  aliases?: readonly string[];
  cardId?: string;
};

const intervalRows = [
  ["t1", "Tīra prīma", 0, "do–do"],
  ["m2", "Maza sekunda", 1, "mi–fa"],
  ["l2", "Liela sekunda", 2, "do–re"],
  ["pl2", "Palielināta sekunda", 3, "la♭–si"],
  ["m3", "Maza terca", 3, "do–mi♭"],
  ["l3", "Liela terca", 4, "do–mi"],
  ["pm4", "Pamazināta kvarta", 4, "do–fa♭"],
  ["t4", "Tīra kvarta", 5, "do–fa"],
  ["pl4", "Palielināta kvarta", 6, "fa–si"],
  ["pm5", "Pamazināta kvinta", 6, "si–fa"],
  ["t5", "Tīra kvinta", 7, "do–sol"],
  ["pl5", "Palielināta kvinta", 8, "do–sol♯"],
  ["m6", "Maza seksta", 8, "do–la♭"],
  ["l6", "Liela seksta", 9, "do–la"],
  ["pm7", "Pamazināta septīma", 9, "sol♯–fa"],
  ["m7", "Maza septīma", 10, "do–si♭"],
  ["l7", "Liela septīma", 11, "do–si"],
  ["t8", "Tīra oktāva", 12, "do–do nākamajā oktāvā"],
] as const;
const intervals: GlossaryEntry[] = intervalRows.map(([abbreviation, term, semitones, example]) => ({
  id: abbreviation, abbreviation, term, chapter: "intervals", example,
  cardId: abbreviation === "pm4" ? "interval-diminished-fourth" : abbreviation === "t5" ? "perfect-fifth" : undefined,
  definition: abbreviation === "pm4"
    ? "Kvarta, kas ir par pustoni šaurāka nekā tīra kvarta. Vienmērīgā temperācijā tā aptver četrus pustoņus."
    : `Vienmērīgā temperācijā aptver ${semitones} ${semitones === 1 ? "pustoni" : "pustoņus"}.`,
  aliases: abbreviation === "pm4" ? ["sm4", "pamazinātā kvarta"]
    : abbreviation === "t5" ? ["tīrā kvinta"]
    : abbreviation === "pl4" ? ["palielinātā kvarta"]
    : abbreviation === "pm5" ? ["pamazinātā kvinta"]
    : [],
}));

const definitions = [
  ["alteracija", "Alterācija", "Nošu augstuma maiņa ar diēzu, bemolu vai citām alterācijas zīmēm.", "notation", "Fa ar diēzu skan pustoni augstāk."],
  ["8vb", "Oktāvu zemāk", "Norādi 8vb zem nošu raksta spēlē vienu oktāvu zemāk, nekā rakstīts.", "notation", "", ["8vb", "ottava bassa"]],
  ["enharmonisms", "Enharmonisms", "Vienmērīgā temperācijā viena augstuma skaņu var pierakstīt un nosaukt dažādi.", "notation", "Fis un Ges skan vienādi, bet ir pierakstīti atšķirīgi.", ["enharmoniski vienādas skaņas"]],
  ["taktsmers", "Taktsmērs", "Taktsmērs rāda, kā taktī grupējas nošu ilgumi. Augšējais skaitlis norāda vienību skaitu, apakšējais — vienības ilgumu.", "rhythm", "3/4 taktī ir trīs ceturtdaļnotu ilgs laiks."],
  ["tempo", "Temps", "Ātrums, kādā skan mūzikas sitieni.", "performance", "Ja ceturtdaļnots ir 60 BPM, viens šāds sitiens ilgst sekundi.", ["BPM"]],
  ["ritms", "Ritms", "Skaņu un paužu ilgumu un uzsvaru secība laikā.", "rhythm"],
  ["priekstakts", "Priekštakts", "Nepilna takts pirms pirmās pilnās takts melodijas sākumā.", "rhythm", "", ["uztakts", "anakruza"]],
  ["tritons", "Tritons", "Trīs toņu jeb sešu pustoņu intervāls. Parastie pieraksti ir palielināta kvarta (pl4) un pamazināta kvinta (pm5).", "intervals", "Fa–si ir palielināta kvarta; si–fa augšup ir pamazināta kvinta."],
  ["solfedzo", "Solfedžo", "Mācību priekšmets, kas attīsta muzikālo dzirdi, ritma izjūtu, nošu lasīšanu un dziedāšanu no lapas.", "intervals"],
  ["skankarta", "Skaņkārta", "Skaņu pakāpju sistēma ar noteiktām savstarpējām attiecībām.", "scales", "Mažors un minors ir diatoniskas skaņkārtas."],
  ["tonalitate", "Tonalitāte", "Skaņkārtas novietojums noteiktā augstumā, ko nosaka tonika un skaņkārtas veids.", "scales", "Do mažora tonika ir do."],
  ["tonika", "Tonika", "Tonalitātes galvenā skaņa, I pakāpe. Harmonijā ar toniku sauc arī uz tās būvēto pamatakordu.", "harmony", "Do mažorā tonikas trijskanis ir do–mi–sol."],
  ["subdominante", "Subdominante", "Tonalitātes IV pakāpe. Klasiskajā harmonijā tā ir arī uz IV pakāpes būvētā akorda funkcija.", "harmony", "Do mažorā subdominantes trijskanis ir fa–la–do."],
  ["dominante", "Dominante", "Tonalitātes V pakāpe. Uz tās būvētais dominantes akords parasti tiecas uz toniku.", "harmony", "Do mažorā dominantes trijskanis ir sol–si–re."],
  ["kadence", "Kadence", "Harmoniska virzība, kas mūzikas frāzes vai formas daļas beigās rada noslēguma vai apstāšanās sajūtu.", "harmony", "Dominante pāriet tonikā (D–T).", ["harmoniskā kadence"]],
  ["puskadence", "Puskadence", "Harmoniskas frāzes noslēgums uz dominantes, kas rada turpinājuma sajūtu.", "harmony"],
  ["solista-kadence", "Solista kadence", "Izcelta, bieži virtuozā solista epizode koncertā.", "form", "Solists spēlē viens, bet orķestris īslaicīgi klusē.", ["kadenza"]],
  ["trijskanis", "Trijskanis", "Trīs dažādu skaņu akords, kuru pamata stāvoklī veido divas terces cita virs citas.", "harmony", "Do–mi–sol ir mažora trijskanis.", ["trijskaņa"]],
  ["septakords", "Septakords", "Četru dažādu skaņu akords, kura pamatstāvoklī starp galējām skaņām ir septīma.", "harmony", "Sol–si–re–fa ir dominantes septakords do mažorā."],
  ["d7", "Dominantes septakords", "Septakords uz tonalitātes V pakāpes: mažora trijskanis ar pievienotu mazu septīmu no pamatskaņas.", "harmony", "Do mažorā D7 ir sol–si–re–fa.", ["D7", "V7"]],
  ["accelerando", "Accelerando", "Pakāpeniski paātrinot tempu.", "performance", "", ["accel"]],
  ["ritardando", "Ritardando", "Pakāpeniski palēninot tempu.", "performance", "", ["rit", "rit."]],
  ["rallentando", "Rallentando", "Pakāpeniski palēninot tempu.", "performance", "", ["rall", "rall."]],
  ["adagio", "Adagio", "Lēni, mierīgi.", "performance"],
  ["presto", "Presto", "Ļoti ātri.", "performance"],
  ["fortissimo", "Fortissimo", "Ļoti skaļi.", "performance", "", ["ff"]],
  ["pianissimo", "Pianissimo", "Ļoti klusi.", "performance", "", ["pp"]],
  ["diminuendo", "Diminuendo", "Pakāpeniski klusāk.", "performance", "", ["dim", "decrescendo"]],
  ["tutti", "Tutti", "Spēlē vai dzied visi attiecīgā ansambļa dalībnieki.", "performance", "Pēc solo posma atkal spēlē viss orķestris."],
  ["kanons", "Kanons", "Polifonijas veids, kurā viena balss noteiktā laika atstatumā seko citas balss melodijai.", "form", "Otra balss iesāk to pašu melodiju par takti vēlāk."],
  ["arija", "Ārija", "Izvērsts skaņdarbs vienai dziedātāja balsij, bieži operā, oratorijā vai kantātē.", "form"],
  ["recitativs", "Rečitatīvs", "Dziedājums, kura ritms un intonācija līdzinās runai.", "form"],
  ["tembrs", "Tembrs", "Skaņas nokrāsa, kas ļauj atšķirt balsis vai instrumentus arī tad, ja tie spēlē vienu skaņu vienādā skaļumā.", "instruments", "Tubas un čella viena un tā pati nots skan dažādi."],
  ["tuba", "Tuba", "Metāla pūšaminstruments ar zemu reģistru, kurā skaņu ierosina lūpu vibrācija iemutnī.", "instruments", "Pūtēju orķestrī tuba bieži spēlē basa partiju."],
] satisfies [string, string, string, FlashcardChapterId, string?, string[]?][];

const practiceLinks: Readonly<Record<string, string>> = {
  tritons: "tritone", priekstakts: "uztakts", enharmonisms: "enharmonism", puskadence: "harmony-half-cadence",
};
const curated: GlossaryEntry[] = definitions.map(([id, term, definition, chapter, example, aliases]) =>
  ({ id, term, definition, chapter, example, aliases, cardId: practiceLinks[id] }));

export function normalizeMusicSearch(value: string) {
  return value.toLocaleLowerCase("lv-LV").normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[♯＃]/gu, "#").replace(/♭/gu, "b").replace(/♮/gu, " bekars ")
    .replace(/[^\p{L}\p{N}#/]+/gu, " ").trim().replace(/\s+/gu, " ");
}

const sourceTerms: GlossaryEntry[] = flashcards.flatMap((card) => {
  // Plain titles from the original definition deck are headwords; exercise prompts are not.
  if (["perfect-fifth", "uztakts"].includes(card.id) || !card.term || /[?]/.test(card.term) || /^(Kā |Ko |Kas |Kur|Vai |Cik |Nosauc |Salīdzini |Atpazīsti |Uzbūvē )/i.test(card.term)
    || card.term.length > 58 || /^(curr-|plus-)/.test(card.id)) return [];
  const chapter = chapterForCategory(card.category);
  if (!chapter) return [];
  const parts = card.term.match(/^(.*?)\s*\(([^()]*)\)$/u);
  const title = parts?.[1] ?? card.term;
  const aliases = [...(parts ? parts[2].split(" / ").filter((part) => !/^\d+$/.test(part)) : [])];
  if (card.id === "piano") aliases.push("p");
  if (card.id === "forte") aliases.push("f");
  if (card.id === "d65") aliases.push("D65");
  if (card.id === "d43") aliases.push("D43");
  if (card.id === "k64") aliases.push("K64");
  if (card.id === "bemols") aliases.push("♭");
  if (card.id === "bekars") aliases.push("♮");
  return [{ id: "card-" + card.id, term: title, definition: card.definition, example: card.example, chapter, cardId: card.id, aliases }];
});

const byTerm = new Map<string, GlossaryEntry>();
for (const item of [...intervals, ...curated, ...sourceTerms]) {
  const title = normalizeMusicSearch(item.term);
  const existing = byTerm.get(title);
  if (existing) {
    if (item.cardId && !existing.cardId) {
      byTerm.set(title, { ...existing, cardId: item.cardId, aliases: Array.from(new Set([...(existing.aliases ?? []), ...(item.aliases ?? [])])) });
    }
  } else {
    byTerm.set(title, item);
  }
}
export const glossaryEntries = [...byTerm.values()].sort((a, b) => a.term.localeCompare(b.term, "lv"));

function key(value: string) {
  const normalized = normalizeMusicSearch(value);
  // m. 3 / pm 4 / D 6/5 are common forms of their compact interval/figure notation.
  return /^(?:pm|pl|sm|[tsdmlk]|vi{1,2})\s+\d[\d/]*$/u.test(normalized) ? normalized.replace(/\s+/g, "") : normalized;
}

const termsIndex = glossaryEntries.map((entry) => ({
  entry,
  headword: key(entry.term),
  aliases: [entry.abbreviation, ...(entry.aliases ?? [])].filter((v): v is string => Boolean(v)).map(key).filter(Boolean),
}));
const cardsIndex = flashcards.map((entry) => {
  const title = key(entry.term);
  const answer = key(`${entry.definition} ${entry.example}`);
  const context = key(`${entry.category} ${flashcardChapters.find((chapter) => chapter.id === chapterForCategory(entry.category))?.label.lv ?? ""}`);
  return { entry, title, answer, context, words: new Set(`${title} ${answer}`.split(" ")) };
});

function phraseScore(value: string, query: string) {
  if (value === query) return 100;
  if (query.length < 2) return 0;
  if (value.startsWith(query + " ")) return 78;
  if (query.length >= 3 && value.startsWith(query)) return 63;
  if ((` ${value} `).includes(` ${query} `)) return 55;
  if (query.length >= 3 && value.split(" ").some((word) => word.startsWith(query))) return 28;
  return 0;
}

type TermMatch = { entry: GlossaryEntry; exact: boolean };
export type SearchResult = { terms: TermMatch[]; cards: Flashcard[] };

export function searchMusicCards(query: string): SearchResult {
  const lookup = key(query);
  if (!lookup) return { terms: [], cards: [] };
  const words = lookup.split(" ");
  const termMatches = termsIndex.flatMap(({ entry, headword, aliases }) => {
    const score = Math.max(phraseScore(headword, lookup) * 2, ...aliases.map((value) => phraseScore(value, lookup) * 2 - 1));
    return score > 0 ? [{ entry, score, exact: score >= 199 }] : [];
  }).sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term, "lv"));
  const exact = termMatches.filter((match) => match.exact).map((match) => match.entry);
  const canonical = [...new Set([lookup, ...exact.flatMap((entry) => [key(entry.term), key(entry.abbreviation ?? "")])])].filter(Boolean);
  return {
    terms: termMatches.map(({ entry, exact }) => ({ entry, exact })),
    cards: cardsIndex.flatMap(({ entry, title, answer, context, words: cardWords }) => {
      const explicit = exact.some((match) => match.cardId === entry.id);
      if (!explicit && lookup.length === 1) return [];
      const match = Math.max(...canonical.map((variant) => {
        const term = phraseScore(title, variant);
        const description = phraseScore(answer, variant);
        const topic = phraseScore(context, variant);
        // Keep a complete match in a question/answer above a loose match in a chapter.
        return Math.max(term * 2, description, topic >= 55 && variant.length >= 4 ? 12 : 0);
      }));
      const keywords = words.length > 1 && words.every((word) => cardWords.has(word));
      const score = (explicit ? 350 : 0) + match + (keywords ? 14 : 0);
      return score > 0 ? [{ entry, score }] : [];
    }).sort((a, b) => b.score - a.score).map(({ entry }) => entry),
  };
}
