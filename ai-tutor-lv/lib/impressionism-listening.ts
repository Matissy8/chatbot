import importedClips from "./impressionism-listening-clips.json";
import { listeningAnswer as answer, listeningText as t, type ListeningAnswer, type ListeningClip, type ListeningTarget } from "./topic-listening-engine";

const clips: Readonly<Record<string, readonly ListeningClip[]>> = importedClips;
export const DEBUSSY = answer("claude-debussy", t("Klods Debisī", "Claude Debussy", "Клод Дебюсси"), ["Claude-Achille Debussy", "Achille-Claude Debussy", "Klods Ašils Debisī"], ["Debussy", "Debisī", "Дебюсси"]);
export const RAVEL = answer("maurice-ravel", t("Moriss Ravēls", "Maurice Ravel", "Морис Равель"), ["Moriss Ravels", "Žozefs Moriss Ravēls", "Joseph Maurice Ravel"], ["Ravel", "Ravēls", "Равель"]);
const main = answer("main-theme", t("Galvenā tēma", "Main theme", "Главная тема"), ["pamattēma", "pamata tēma", "galvenā partija", "galvenās partijas tēma", "главная партия"]);
const secondary = answer("secondary-theme", t("Blakustēma", "Secondary theme", "Побочная тема"), ["blakuspartija", "blakus tēma", "blakuspartijas tēma", "second subject", "побочная партия"]);
const middle = answer("middle-section", t("Vidusdaļa", "Middle section", "Средний раздел"), ["vidus daļa", "middle", "середина"]);
const outer = answer("outer-sections", t("Maldaļas", "Outer sections", "Крайние разделы"), ["maldaļa", "malu daļas", "sākuma daļa", "первый раздел"]);
const firstTheme = answer("theme-1", t("1. tēma", "Theme 1", "1-я тема"), ["1", "I", "pirmā tēma", "theme a", "first theme", "1 тема", "первая тема"]);
const secondTheme = answer("theme-2", t("2. tēma", "Theme 2", "2-я тема"), ["2", "II", "otrā tēma", "theme b", "second theme", "2 тема", "вторая тема"]);
const partOne = answer("part-1", t("I daļa", "Movement I", "I часть"), ["I", "1", "1. daļa", "pirmā daļa", "first movement", "1 часть", "первая часть"]);

const cathedrale = answer("debussy-sunken-cathedral", t("Nogrimusī katedrāle", "The Sunken Cathedral", "Затонувший собор"), ["La Cathédrale engloutie", "The Submerged Cathedral", "Prelūdija Nr. 10 Nogrimusī katedrāle"], ["katedrāle", "cathedral"]);
const faune = answer("debussy-faune", t("Prelūdija fauna pēcpusdienas diendusai", "Prelude to the Afternoon of a Faun", "Прелюдия к послеполуденному отдыху фавна"), ["Prélude à l’après-midi d’un faune", "Fauna pēcpusdienas diendusa", "Prelude to the Afternoon of the Faun", "Fauna diendusa"], ["Fauns", "Faun", "Фавн"]);
const nocturnes = answer("debussy-nocturnes", t("Noktirnes", "Nocturnes", "Ноктюрны"), ["Trois Nocturnes", "Trīs noktirnes", "Three Nocturnes", "Simfoniskais triptihs Noktirnes"]);
const nuages = answer("nuages", t("I. Mākoņi", "I. Clouds", "I. Облака"), ["Mākoņi", "Nuages", "Clouds", "Облака", "1"]);
const fetes = answer("fetes", t("II. Svētki", "II. Festivals", "II. Празднества"), ["Svētki", "Fêtes", "Festivals", "Празднества", "2"]);
const sirenes = answer("sirenes", t("III. Sirēnas", "III. Sirens", "III. Сирены"), ["Sirēnas", "Sirènes", "Sirens", "Сирены", "3"]);
const rapsodie = answer("ravel-rapsodie-espagnole", t("Spāņu rapsodija", "Spanish Rhapsody", "Испанская рапсодия"), ["Rapsodie espagnole", "Rhapsodie espagnole", "Rapsodija spāņu stilā"], ["Rapsodija", "Rhapsody", "Рапсодия"]);
const malaguena = answer("malaguena", t("II. Malagenja", "II. Malagueña", "II. Малагенья"), ["Malagenja", "Malagēņa", "Malagueña", "Малагенья", "2"]);
const feria = answer("feria", t("IV. Svētki", "IV. Fair", "IV. Ферия"), ["Svētki", "Gadatirgus", "Feria", "Fair", "Ферия", "4"]);
const bolero = answer("ravel-bolero", t("Bolero", "Boléro", "Болеро"), ["M. 81", "Bolero M.81"]);
const concerto = answer("ravel-concerto-g", t("Sol mažora klavierkoncerts", "Piano Concerto in G major", "Фортепианный концерт соль мажор"), ["Klavierkoncerts Sol mažorā", "Klavierkoncerts G dur", "Klavierkoncerts G mažorā", "Concerto pour piano en sol majeur", "Concerto in G"], ["klavierkoncerts", "piano concerto"]);
const gaspard = answer("ravel-gaspard", t("Nakts rēgi", "Gaspard de la nuit", "Ночной Гаспар"), ["Gaspārs no nakts", "Nakts Gaspārs", "Cikls Nakts rēgi"]);
const daphnis = answer("ravel-daphnis", t("Dafnīds un Hloja", "Daphnis and Chloe", "Дафнис и Хлоя"), ["Dafnis un Hloja", "Daphnis et Chloé", "Daphnis et Chloe", "Daphnis & Chloé", "balets Dafnīds un Hloja"]);

const STUDY_SOURCES: Readonly<Record<string, { url: string; performer: string }>> = {
  "debussy-nocturnes": { url: "https://nationalphilharmonic.tv/en/koncertas/claude-debussy-nocturnes/", performer: "Lithuanian National Philharmonic" },
  "ravel-rapsodie-espagnole": { url: "https://www.youtube.com/watch?v=bbIAPqQcWkQ", performer: "Frankfurt Radio Symphony · Pablo Heras-Casado" },
  "ravel-concerto-g": { url: "https://www.youtube.com/watch?v=48AJ0Nl2YpQ", performer: "WDR Sinfonieorchester · Louis Lortie · Simone Young" },
};
function item(id: string, composer: ListeningAnswer, work: ListeningAnswer, section?: ListeningAnswer, theme?: ListeningAnswer): ListeningTarget {
  return { id, composer, work, section, theme, clips: clips[id] ?? [], study: STUDY_SOURCES[work.id] };
}

export const IMPRESSIONISM_TARGETS: readonly ListeningTarget[] = [
  item("deb-voiles", DEBUSSY, answer("debussy-voiles", t("Buras", "Sails", "Паруса"), ["Voiles", "Veils", "Plīvuri", "Prelūdija Nr. 2 Buras"])),
  item("deb-fille", DEBUSSY, answer("debussy-fille", t("Meitene ar linu krāsas matiem", "The Girl with the Flaxen Hair", "Девушка с волосами цвета льна"), ["La fille aux cheveux de lin", "Meitene ar linu matiem", "The Girl with the Flaxen Hair"])),
  item("deb-serenade", DEBUSSY, answer("debussy-serenade", t("Pārtrauktā serenāde", "The Interrupted Serenade", "Прерванная серенада"), ["La sérénade interrompue", "Interrupted Serenade"], ["Serenāde", "Serenade"])),
  item("deb-cathedrale-main", DEBUSSY, cathedrale, undefined, main),
  item("deb-cathedrale-middle", DEBUSSY, cathedrale, undefined, middle),
  item("deb-faune-main", DEBUSSY, faune, undefined, main),
  item("deb-faune-middle", DEBUSSY, faune, undefined, middle),
  item("deb-nuages-outer", DEBUSSY, nocturnes, nuages, outer),
  item("deb-nuages-middle", DEBUSSY, nocturnes, nuages, middle),
  item("deb-fetes-outer", DEBUSSY, nocturnes, fetes, outer),
  item("deb-fetes-middle", DEBUSSY, nocturnes, fetes, answer("approaching-march", t("Vidusdaļa: tuvojošais maršs", "Middle section: approaching march", "Средний раздел: приближающийся марш"), ["vidusdaļa", "maršs", "march", "middle section", "марш"])),
  item("deb-sirenes", DEBUSSY, nocturnes, sirenes),
  item("rav-jeux", RAVEL, answer("ravel-jeux", t("Strūklaka", "Fountains", "Игра воды"), ["Jeux d’eau", "Jeux deau", "Fountains", "Water Games", "Water Play", "Ūdens spēles", "Ūdens rotaļas"])),
  item("rav-pavane", RAVEL, answer("ravel-pavane", t("Pavana mirušajai princesei", "Pavane for a Dead Princess", "Павана на смерть инфанты"), ["Pavane pour une infante défunte", "Pavana mirušai princesei", "Pavana mirušajai infantai"], ["Pavana", "Pavane", "Павана"])),
  item("rav-sonatine-1", RAVEL, answer("ravel-sonatine", t("Sonatīne", "Sonatine", "Сонатина"), ["Sonatina"]), partOne, main),
  item("rav-gibet", RAVEL, gaspard, answer("le-gibet", t("II. Karātavas", "II. The Gallows", "II. Виселица"), ["Karātavas", "Le Gibet", "The Gallows", "Виселица", "2"])),
  item("rav-scarbo", RAVEL, gaspard, answer("scarbo", t("III. Skarbo", "III. Scarbo", "III. Скарбо"), ["Skarbo", "Scarbo", "Скарбо", "3"])),
  item("rav-rapsodie-nuit", RAVEL, rapsodie, answer("prelude-a-la-nuit", t("I. Nakts prelūdija", "I. Prelude to the Night", "I. Прелюдия к ночи"), ["Nakts prelūdija", "Prélude à la nuit", "Prelude to the Night", "Прелюдия к ночи", "1"])),
  item("rav-rapsodie-malag-1", RAVEL, rapsodie, malaguena, firstTheme),
  item("rav-rapsodie-malag-2", RAVEL, rapsodie, malaguena, secondTheme),
  item("rav-rapsodie-habanera", RAVEL, rapsodie, answer("habanera", t("III. Habanēra", "III. Habanera", "III. Хабанера"), ["Habanera", "Хабанера", "3"])),
  item("rav-rapsodie-fete-main", RAVEL, rapsodie, feria, main),
  item("rav-rapsodie-fete-jota", RAVEL, rapsodie, feria, answer("aragonese-jota", t("Aragonas hotas tēma", "Aragonese jota theme", "Тема арагонской хоты"), ["Aragonas hota", "Aragonese jota", "hota", "jota", "арагонская хота"])),
  item("rav-bolero-1", RAVEL, bolero, undefined, firstTheme),
  item("rav-bolero-2", RAVEL, bolero, undefined, secondTheme),
  item("rav-concerto-main", RAVEL, concerto, partOne, main),
  item("rav-concerto-secondary", RAVEL, concerto, partOne, secondary),
  item("rav-daphnis-dawn", RAVEL, daphnis, answer("suite-2-dawn", t("Rītausmas skats", "Daybreak", "Рассвет"), ["Rītausma", "Lever du jour", "Sunrise", "Dawn", "Рассвет", "Otrā svīta Rītausma", "Suite No. 2 Daybreak"])),
];
