import { parseLanguage, type Language } from "./i18n";
import { SITE_DESCRIPTION, SITE_TITLE } from "./site";

/** A same-origin preference, never authentication or personal information. */
export const INTERFACE_LANGUAGE_COOKIE = "maestro-interface-language";
export const INTERFACE_LANGUAGE_STORAGE = "ai-tutor-language";

export const interfaceMetadata = {
  lv: { title: SITE_TITLE, description: SITE_DESCRIPTION, locale: "lv_LV", home: "Sākumlapa", help: "Maestro pamācība", privacy: "Privātuma politika un AI lietošanas noteikumi", landing: "Dzirdes treniņi, solfedžo un mūzikas teorija" },
  en: { title: "Maestro — Music theory and solfège AI assistant", description: "Interactive music theory, solfège and harmony learning for music students: quizzes, flashcards and the Maestro AI tutor.", locale: "en_US", home: "Home", help: "How to use Maestro", privacy: "Privacy policy and AI terms of use", landing: "Ear training, solfège and music theory" },
  ru: { title: "Maestro — ИИ-помощник по теории музыки и сольфеджио", description: "Интерактивная платформа для изучения теории музыки, сольфеджио и гармонии: викторины, карточки и ИИ-преподаватель Maestro.", locale: "ru_RU", home: "Главная", help: "Как пользоваться Maestro", privacy: "Политика конфиденциальности и правила использования ИИ", landing: "Тренировка слуха, сольфеджио и теория музыки" },
} satisfies Record<Language, {title:string;description:string;locale:string;home:string;help:string;privacy:string;landing:string}>;

export function readInterfaceLanguage(value: unknown): Language {
  return parseLanguage(typeof value === "string" ? value.toLowerCase() : value) ?? "lv";
}

export function interfacePageTitle(path: string, language: Language): string {
  const copy = interfaceMetadata[language];
  const specific = path === "/" ? copy.landing : path === "/sakumlapa" ? copy.home : path === "/help" ? copy.help : path === "/privacy" ? copy.privacy : "";
  return specific ? specific + " | Maestro" : copy.title;
}
