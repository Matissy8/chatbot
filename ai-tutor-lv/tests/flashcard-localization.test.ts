import assert from "node:assert/strict";
import { test } from "node:test";
import { flashcards, isLatvianOnlyFlashcard, reviewRpcForFlashcard } from "../lib/flashcards-catalog";
import { cardsInChapter, flashcardChapters, flashcardTopicLabel, type FlashcardChapterId } from "../lib/flashcard-chapters";
import { localizedFlashcard,flashcardCountLabel,russianPlural } from "../lib/flashcard-localization";
import { generatedCardCopy } from "../lib/flashcard-localization-generated";
import { glossaryEntries,localizedGlossary,searchMusicCards } from "../lib/flashcard-glossary";
import { MUSIC_DUEL_TERMS } from "../lib/music-terms-duel";
import type { Language } from "../lib/i18n";
const locales=["lv","en","ru"] as const;
const byId=new Map(flashcards.map(card=>[card.id,card]));
const pitchRun=/(?:[A-H](?:is|es|s)?[♯♭]*\d*)(?:[–-](?:[A-H](?:is|es|s)?[♯♭]*\d*)){2,}/g;
const wordLeak=/(?:skaņas|pustoņi|pakāpe|trijskanis|ceturtdaļnota|noturēts|atslēgas zīmes|pirmajā|pazemināta)/i;
function cardLocale(id:string,lang:Language) { const card=byId.get(id);assert.ok(card,id);return localizedFlashcard(card,lang); }
function expectText(id:string,lang:Language,field:"term"|"definition"|"example",pattern:RegExp){assert.match(cardLocale(id,lang)[field],pattern,id+" "+lang+" "+field);}
function chapterAudit(chapter:FlashcardChapterId) {
 const cards=cardsInChapter(chapter); assert.ok(cards.length>0);
 for(const card of cards){
  assert.equal(isLatvianOnlyFlashcard(card.id),false,card.id);
  assert.ok(reviewRpcForFlashcard(card.id),card.id);
  for(const lang of locales){const copy=localizedFlashcard(card,lang);assert.equal(copy.complete,true,card.id+" "+lang);assert.equal(copy.language,lang);
   assert.ok(copy.term.trim()&&copy.definition.trim());assert.ok(!card.example||copy.example.trim());assert.ok(flashcardTopicLabel(card.category,lang));
   const joined=[copy.term,copy.definition,copy.example].join(" ");
   assert.doesNotMatch(joined,/\bundefined\b|\bNaN\b|\uFFFD|\[TODO\]|\[TRANSLATION\]/);
   if(lang!=="lv"){assert.doesNotMatch(joined,wordLeak,card.id+" "+lang);
    if(generatedCardCopy(card,lang))for(const pitches of card.definition.match(pitchRun)??[]){ assert.ok(copy.definition.includes(pitches),card.id+" "+lang+" "+pitches); }
   }
  }
 }
 return cards.length;
}
test("1 notation — 83 cards, clefs, barline accidentals and octave terminology",()=>{
 assert.equal(chapterAudit("notation"),83);expectText("curr-staff-treble-2","en","definition",/G4/);expectText("curr-staff-bass-6","ru","definition",/F3/);expectText("curr-next-measure","en","definition",/F natural/);expectText("curr-tied-accidental","ru","definition",/фа-диез/);
});
test("2 rhythm — 139 cards, articles, plural and metronome arithmetic",()=>{
 assert.equal(chapterAudit("rhythm"),139); for(const bpm of [48,60,72,80,90,96,120,144])for(let n=1;n<=4;n++){const id="curr-timing-"+bpm+"-"+n;const expected=Math.round(60*n/bpm*1000)/1000;for(const lang of locales){const a=cardLocale(id,lang);const num=Number(a.definition.match(/\d+(?:[,.]\d+)?/)?.[0].replace(",","."));assert.equal(num,expected,id+" "+lang);if(lang==="ru"&&n===1)assert.match(a.term,/одна четвертная доля/);if(lang==="en"&&n===1)assert.match(a.term,/does one/);}}
 expectText("curr-dotted-4-0","en","term",/an eighth note/);expectText("curr-dotted-4-0","ru","definition",/Восьмая нота с одной точкой/);
});
test("3 intervals — 145 cards, diminished fourth naming and compound interval",()=>{
 assert.equal(chapterAudit("intervals"),145);expectText("curr-interval-c-pm4","lv","definition",/Pamazināta kvarta/);expectText("curr-interval-c-pm4","en","definition",/Diminished fourth \(pm4\)/);expectText("curr-interval-c-pm4","ru","definition",/Уменьшённая кварта \(pm4\)/);expectText("curr-compound-m9","en","definition",/Minor ninth/);expectText("curr-compound-m9","ru","example",/13 полутонов/);expectText("curr-build-g-l3-down","en","term",/a descending major third/);
});
test("4 scales — 152 cards, signature and raised scale degrees",()=>{
 assert.equal(chapterAudit("scales"),152);for(const l of locales){expectText("curr-major-fs-signature",l,"definition",/Fis, Cis, Gis, Dis, Ais, Eis/);expectText("curr-minor-a-harmonic",l,"definition",/A–H–C–D–E–F–Gis–A/);expectText("curr-minor-a-melodic",l,"definition",/A–H–C–D–E–Fis–Gis–A/);}expectText("paralelas-tonalitates","en","term",/Relative keys/);expectText("vienvarda-tonalitates","en","term",/Parallel keys/);
});
test("5 harmony — 248 cards, pitches and conventional inversion names",()=>{
 assert.equal(chapterAudit("harmony"),248); for(const l of locales)expectText("curr-build-chord-c-maj7",l,"definition",/C–E–G–H/);
 expectText("curr-inversion-c-two","en","definition",/Third inversion.*4\/2/);expectText("curr-inversion-c-two","ru","definition",/Секундаккорд/);expectText("curr-function-c-dominant43","en","definition",/Second inversion.*4\/3/);
 expectText("curr-resolve-c-dominant","ru","definition",/H → C вверх; F → E вниз/);
});
test("6 performance — 73 cards, Italian terms, dynamics and contrasts",()=>{
 assert.equal(chapterAudit("performance"),73);expectText("curr-tempo-meno","en","definition",/calmer or slower/);expectText("curr-tempo-meno","ru","definition",/спокойнее/);expectText("curr-dynamic-decrescendo-ff","ru","definition",/ff.*уменьшай/);expectText("curr-play-slur-tie","en","definition",/tie combines their durations/);
});
test("7 form and history — 84 cards, variation, rondo, composers and work names",()=>{
 assert.equal(chapterAudit("form"),84);expectText("curr-shape-rounded-binary","en","definition",/A, then B–A′/);expectText("curr-shape-rounded-binary","ru","term",/репризной двухчастной формы/);expectText("curr-hist-darzins","en","definition",/Emīls Dārziņš/);expectText("curr-hist-darzins","ru","definition",/Дарзиньш/);
});
test("8 instrumentation — 76 cards, viola, tuba and concert pitches",()=>{
 assert.equal(chapterAudit("instruments"),76);expectText("curr-instr-viola","en","definition",/Alto clef/);expectText("curr-instr-viola","ru","definition",/Альтовый/);expectText("instruments-tuba-family","en","definition",/Brass/);
 for(const l of locales)expectText("curr-transpose-bb-trumpet-h4",l,"definition",/A4/);
 for(const card of cardsInChapter("instruments").filter(c=>c.id.startsWith("curr-transpose-"))){const note=card.definition.match(/[A-H](?:is|es|s)?[♯♭]*\d+/)?.[0];assert.ok(note,card.id);for(const l of locales)assert.ok(localizedFlashcard(card,l).definition.includes(note),card.id+" "+l);}
});
test("9 glossary — 138 entries, source-linked answer meaning and exact multilingual queries",()=>{
 assert.equal(glossaryEntries.length,138);
 for(const entry of glossaryEntries)for(const lang of locales){const loc=localizedGlossary(entry,lang);assert.equal(loc.complete,true,entry.id+" "+lang);assert.equal(loc.language,lang);assert.ok(loc.term.trim()&&loc.definition.trim());assert.ok(!entry.example||loc.example?.trim());if(lang!=="lv")assert.doesNotMatch(loc.definition,wordLeak);}
 for(const [query,lang,expected] of [["perfect fifth","en","Perfect fifth"],["чистая квинта","ru","Чистая квинта"],["tīra kvinta","lv","Tīra kvinta"],["syncopation","en","Syncopation"],["синкопа","ru","Синкопа"],["pm4","en","Diminished fourth"],["sm4","ru","Уменьшённая кварта"]] as const){
  const hit=searchMusicCards(query,lang);assert.ok(hit.terms[0].exact,query);assert.equal(localizedGlossary(hit.terms[0].entry,lang).term,expected);assert.ok(hit.cards.length>0);
 }
});
test("10 word forms and duel — Russian number agreement and Italian originals",()=>{
 assert.equal(MUSIC_DUEL_TERMS.length,100);
 for(const item of MUSIC_DUEL_TERMS){assert.ok(item.italian.trim());for(const lang of locales)assert.ok(item.translations[lang]?.trim(),item.italian+" "+lang);}
 const values=[0,1,2,4,5,8,11,21,22,25,100,1000],expected=["карточек","карточка","карточки","карточки","карточек","карточек","карточек","карточка","карточки","карточек","карточек","карточек"];
 assert.deepEqual(values.map(n=>flashcardCountLabel(n,"ru","cards")),expected);
 assert.equal(flashcardCountLabel(8,"ru","chapters"),"учебных разделов");
 assert.equal(flashcardCountLabel(1,"en","cards"),"card");assert.equal(flashcardCountLabel(2,"en","cards"),"cards");assert.equal(flashcardCountLabel(1000,"lv","cards"),"kartīšu");
 assert.equal(russianPlural(112,["полутон","полутона","полутонов"]),"полутонов");
 assert.equal(flashcards.length,1000);assert.equal(new Set(flashcardChapters.flatMap(ch=>cardsInChapter(ch.id).map(c=>c.id))).size,1000);
});
