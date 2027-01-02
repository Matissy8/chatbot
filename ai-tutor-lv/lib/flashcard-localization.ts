import type { Flashcard } from "./flashcards-catalog";
import type { Language } from "./i18n";
import { generatedCardCopy, type CardCopy } from "./flashcard-localization-generated";
import { originalCardRows } from "./flashcard-localization-original";
import { expandedCardRows } from "./flashcard-localization-expanded";
import { curriculumCardRows } from "./flashcard-localization-curriculum";
import { repertoireCardRowsA } from "./flashcard-localization-repertoire-a";
import { repertoireCardRowsB } from "./flashcard-localization-repertoire-b";

export type LocalizedFlashcard = CardCopy & { language: Language; complete: boolean };
const authored = new Map<string,{ en: CardCopy; ru: CardCopy }>();
for (const rows of [originalCardRows,expandedCardRows,curriculumCardRows,repertoireCardRowsA,repertoireCardRowsB]) {
  for (const row of rows.trim().split(/\r?\n/)) {
    const fields = row.split("|");
    if (fields.length !== 7) throw new Error("Malformed flashcard translation: "+fields[0]);
    const [id,et,ed,ee,rt,rd,re] = fields;
    if (authored.has(id)) throw new Error("Duplicate flashcard translation: "+id);
    authored.set(id,{en:{term:et,definition:ed,example:ee},ru:{term:rt,definition:rd,example:re}});
  }
}
export function localizedFlashcard(card:Flashcard, language:Language):LocalizedFlashcard {
  const base={term:card.term,definition:card.definition,example:card.example};
  if(language==="lv"){const definition=/^curr-(?:staff-|interval-[a-h][sf]*-|dotted-\d+-0$)/.test(card.id)?base.definition[0].toUpperCase()+base.definition.slice(1):base.definition;return {...base,definition,example:base.example.replace("papildus oktāva","papildu oktāva"),language,complete:true};}
  const copy=authored.get(card.id)?.[language] ?? generatedCardCopy(card,language);
  if(!copy || !copy.term.trim() || !copy.definition.trim() || (card.example.trim()&&!copy.example.trim()))return {...base,language:"lv",complete:false};
  return {...copy,language,complete:true};
}
export function hasLocalizedFlashcard(card:Flashcard) {
  return localizedFlashcard(card,"en").complete && localizedFlashcard(card,"ru").complete;
}
export function russianPlural(n:number,forms:readonly[string,string,string]){
  const abs=Math.abs(n),last=abs%10,last2=abs%100;
  return forms[last===1&&last2!==11?0:last>=2&&last<=4&&!(last2>=12&&last2<=14)?1:2];
}
export function flashcardCountLabel(n:number,language:Language,kind:"cards"|"chapters"){
  const en=kind==="cards"?["card","cards"]:["study chapter","study chapters"],lv=kind==="cards"?["kartīte","kartītes","kartīšu"]:["mācību nodaļa","mācību nodaļas","mācību nodaļu"],ru=kind==="cards"?["карточка","карточки","карточек"]:["учебный раздел","учебных раздела","учебных разделов"];
  if(language==="ru")return russianPlural(n,ru as [string,string,string]);
  if(language==="en")return en[n===1?0:1];
  return lv[n%10===1&&n%100!==11?0:n%10===0||n%100>=11&&n%100<=19?2:1];
}
