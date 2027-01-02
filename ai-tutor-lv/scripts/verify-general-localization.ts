import assert from "node:assert/strict";
import ts from "typescript";
import { readFileSync } from "node:fs";
import { translate } from "../lib/i18n";
import { localizePeriodIssue } from "../lib/period-ui-localization";
import { PERIOD_KEY_OPTIONS } from "../lib/music/period-types";

// Independently selected UI phrases, spanning navigation, consent, audio, theory and legal copy.
const samples = [
  [
    "Viktorīnas režīms",
    "Quiz mode",
    "Режим викторины"
  ],
  [
    "Audio analīze",
    "Audio analysis",
    "Анализ аудио"
  ],
  [
    "Līderu sarakstā tiek rādīti tikai skolēni, audzēkņi un patstāvīgie audzēkņi.",
    "Only school students, music-school students and independent learners are shown on the leaderboard.",
    "В таблице лидеров отображаются только школьники, учащиеся музыкальных школ и те, кто учится самостоятельно."
  ],
  [
    "Attēlam jābūt JPG, PNG, WebP vai GIF formātā.",
    "The image must be in JPG, PNG, WebP or GIF format.",
    "Изображение должно быть в формате JPG, PNG, WebP или GIF."
  ],
  [
    "Pievienot nošu failu",
    "Attach a sheet-music file",
    "Прикрепить файл с нотами"
  ],
  [
    "Izveidot muzikālo periodu",
    "Create a musical period",
    "Создать музыкальный период"
  ],
  [
    "Pievienotais attēls",
    "Attached image",
    "Прикреплённое изображение"
  ],
  [
    "Izmanto PNG, JPEG vai WebP attēlu.",
    "Use a PNG, JPEG or WebP image.",
    "Используй изображение в формате PNG, JPEG или WebP."
  ],
  [
    "Attēlam jābūt mazākam par 4 MB.",
    "The image must be smaller than 4 MB.",
    "Размер изображения должен быть меньше 4 МБ."
  ],
  [
    "Neizdevās nolasīt attēlu.",
    "Could not read the image.",
    "Не удалось прочитать изображение."
  ],
  [
    "Atbilde nav pieejama.",
    "The answer is unavailable.",
    "Ответ недоступен."
  ],
  [
    "Gatavie tēmu komplekti",
    "Ready-made topic sets",
    "Готовые наборы тем"
  ],
  [
    "Izvēlies komplektu un AI uzdos tēmas pa vienai.",
    "Choose a set and AI will quiz you on one topic at a time.",
    "Выбери набор, и ИИ будет задавать вопросы по одной теме за раз."
  ],
  [
    "Mans tēmu saraksts",
    "My list of topics",
    "Мой список тем"
  ],
  [
    "Iekopē tēmu sarakstu vai pievieno kladē uzņemtu attēlu — AI izvilks tēmas un pārjautās tās.",
    "Paste a list of topics or attach a photo of your notebook. AI will identify the topics and quiz you on them.",
    "Вставь список тем или приложи фотографию тетради. ИИ выделит темы и проверит твои знания."
  ],
  [
    "1. Dārziņš — Melanholiskais valsis…",
    "1. Dārziņš — Melancholy Waltz…",
    "1. Дарзиньш — Меланхолический вальс…"
  ],
  [
    "Gatavoju atbildi…",
    "Preparing an answer…",
    "Готовлю ответ…"
  ],
  [
    "Mana atbilde",
    "My answer",
    "Мой ответ"
  ],
  [
    "Raksti savu atbildi…",
    "Enter your answer…",
    "Введи свой ответ…"
  ],
  [
    "Sūtīt",
    "Send",
    "Отправить"
  ],
  [
    "Bez konta",
    "No account required",
    "Без аккаунта"
  ],
  [
    "Bez mikrofona",
    "No microphone required",
    "Без микрофона"
  ],
  [
    "Savā tempā",
    "At your own pace",
    "В своём темпе"
  ],
  [
    "01 / TRENIŅI",
    "01 / PRACTICE",
    "01 / ТРЕНИРОВКИ"
  ],
  [
    "Ko atkārtosi šodien?",
    "What will you review today?",
    "Что повторишь сегодня?"
  ],
  [
    "Izvēlies pēc tā, kas šobrīd jūk, nevis pēc tā, cik daudz laika tev ir.",
    "Choose what you currently find confusing, rather than how much time you have.",
    "Выбирай то, в чём пока путаешься, а не то, на что хватает времени."
  ],
  [
    "SOLFEDŽO",
    "SOLFÈGE",
    "СОЛЬФЕДЖИО"
  ],
  [
    "MŪZIKAS TEORIJA",
    "MUSIC THEORY",
    "ТЕОРИЯ МУЗЫКИ"
  ],
  [
    "MŪZIKAS LITERATŪRA",
    "MUSIC LITERATURE",
    "МУЗЫКАЛЬНАЯ ЛИТЕРАТУРА"
  ],
  [
    "Sadzirdi intervālu",
    "Recognise the interval by ear",
    "Определи интервал на слух"
  ],
  [
    "Noteikumu un privātuma sadaļas",
    "Terms and privacy sections",
    "Разделы правил и конфиденциальности"
  ],
  [
    "Lietošanas noteikumi",
    "Terms of use",
    "Правила использования"
  ],
  [
    "AI un 13+ noteikumi",
    "AI and age 13+ rules",
    "ИИ и правила 13+"
  ],
  [
    "Sīkdatnes",
    "Cookies",
    "Файлы cookie"
  ],
  [
    "Lietošanas noteikumi (Terms of Use)",
    "Terms of use",
    "Правила использования"
  ],
  [
    "Platforma Maestro ir paredzēta pašmācībai, mūzikas teorijas, solfedžo, harmonijas un mūzikas literatūras treniņiem Latvijas mūzikas skolu un vidusskolu audzēkņiem, pedagogiem un interesentiem.",
    "Maestro is intended for independent study and practice in music theory, solfège, harmony and music literature for students, teachers and enthusiasts in Latvian music schools and secondary schools.",
    "Платформа Maestro предназначена для самостоятельного обучения и практики по теории музыки, сольфеджио, гармонии и музыкальной литературе учащихся латвийских музыкальных и средних школ, педагогов и всех заинтересованных."
  ],
  [
    "Lietotājs apņemas izmantot platformu mācību mērķiem, necenšoties traucēt pakalpojuma darbību vai piekļūt citu lietotāju datiem.",
    "Users agree to use the platform for educational purposes without attempting to disrupt the service or access other users’ data.",
    "Пользователь обязуется использовать платформу в учебных целях, не пытаясь нарушать работу сервиса или получать доступ к данным других пользователей."
  ],
  [
    "Augšupielādējot attēlus vai jautājumus čatā, lietotājs nedrīkst pievienot citu cilvēku personas datus vai materiālus, uz kuriem nav tiesību izmantot tos mācību vajadzībām.",
    "When uploading images or questions in chat, users must not include other people's personal data or materials they have no right to use for educational purposes.",
    "При загрузке изображений или вопросов в чат пользователь не должен добавлять персональные данные других людей или материалы, на использование которых в учебных целях у него нет прав."
  ],
  [
    "Platformas XP punkti, līmeņi, sērijas un treniņu rezultāti kalpo motivācijai un pašpārbaudei un nav oficiālas skolas atzīmes.",
    "XP points, levels, streaks and practice results are for motivation and self-assessment, not official school grades.",
    "Очки XP, уровни, серии и результаты тренировок предназначены для мотивации и самопроверки, а не являются официальными школьными оценками."
  ],
  [
    "Privātuma politika (GDPR / VDAR)",
    "Privacy policy (GDPR)",
    "Политика конфиденциальности (GDPR)"
  ],
  [
    "GDPR ietvaros jums ir tiesības piekļūt saviem datiem, tos izlabot, dzēst, ierobežot apstrādi, iebilst pret apstrādi un saņemt savus datus pārnesamā formā.",
    "Under the GDPR, you have the right to access, correct or erase your data, restrict or object to processing, and receive your data in a portable format.",
    "Согласно GDPR вы имеете право получить доступ к своим данным, исправить или удалить их, ограничить обработку, возразить против обработки и получить данные в переносимом формате."
  ],
  [
    "Iestatījumos varat lejupielādēt eksportu JSON formātā vai neatgriezeniski dzēst kontu un ar to saistītos datus. Ja pieprasātās tiesības nevar izpildīt pašapkalpošanās veidā, sazinieties ar platformas datu aizsardzības kontaktpersonu.",
    "In settings, you can download a JSON export or permanently delete your account and its associated data. If you cannot exercise the requested rights through self-service, contact the platform's data protection contact person.",
    "В настройках можно скачать экспорт в формате JSON или навсегда удалить аккаунт и связанные с ним данные. Если воспользоваться запрошенными правами самостоятельно невозможно, обратитесь к контактному лицу платформы по защите данных."
  ],
  [
    "Kontakti",
    "Contact",
    "Контакты"
  ],
  [
    "Privātuma jautājumiem un datu subjekta pieprasījumiem varat izmantot platformas oficiālos kontaktus, kas tiek publicēti Maestro projekta dokumentācijā.",
    "For privacy questions and data subject requests, use the platform's official contact details published in the Maestro project documentation.",
    "По вопросам конфиденциальности и запросам субъектов данных используйте официальные контакты платформы, опубликованные в документации проекта Maestro."
  ],
  [
    "Ja uzskatāt, ka personas datu apstrāde pārkāpj Jūsu tiesības, tiesības iesniegt sūdzību ir arī Latvijas Datu valsts inspekcijai.",
    "If you believe that processing personal data infringes your rights, you also have the right to lodge a complaint with Latvia's Data State Inspectorate.",
    "Если вы считаете, что обработка персональных данных нарушает ваши права, вы также вправе подать жалобу в Государственную инспекцию данных Латвии."
  ],
  [
    "Atpakaļ uz Maestro",
    "Back to Maestro",
    "Назад к Maestro"
  ],
  [
    "Versija 1.0 • Atjaunināts: 2026. gada novembris",
    "Version 1.0 • Updated: November 2026",
    "Версия 1.0 • Обновлено: ноябрь 2026 г."
  ],
  [
    "ES GDPR / VDAR un EU AI Act atbilstība",
    "Compliance with the EU GDPR and EU AI Act",
    "Соответствие GDPR ЕС и Акту ЕС об ИИ"
  ],
  [
    "Privātuma politika un mākslīgā intelekta lietošanas noteikumi",
    "Privacy policy and AI terms of use",
    "Политика конфиденциальности и правила использования ИИ"
  ],
  [
    "Šajā lapā izskaidroti personas datu apstrādes principi Maestro mūzikas izglītības platformā, mākslīgā intelekta caurspīdīgums un personas datu subjektu tiesības Latvijā.",
    "This page explains personal data processing principles on the Maestro music-learning platform, AI transparency and the rights of data subjects in Latvia.",
    "На этой странице объясняются принципы обработки персональных данных на музыкальной образовательной платформе Maestro, прозрачность ИИ и права субъектов персональных данных в Латвии."
  ]
];

const dictionaryFile = readFileSync("lib/i18n.ts","utf8");
const ast = ts.createSourceFile("i18n.ts",dictionaryFile,ts.ScriptTarget.Latest,true);
const dictionaries: Record<string,Map<string,string>> = {};
function walk(n:ts.Node) {
 if(ts.isVariableDeclaration(n) && n.name.getText(ast)==="translations" && n.initializer && ts.isObjectLiteralExpression(n.initializer)) {
  for(const entry of n.initializer.properties) if(ts.isPropertyAssignment(entry) && ts.isObjectLiteralExpression(entry.initializer)) {
   const dict = new Map<string,string>();
   for(const prop of entry.initializer.properties) if(ts.isPropertyAssignment(prop) && ts.isStringLiteralLike(prop.name) && ts.isStringLiteralLike(prop.initializer)) {
    assert(!dict.has(prop.name.text),"Duplicate key: "+prop.name.text);
    dict.set(prop.name.text,prop.initializer.text);
   }
   dictionaries[entry.name.getText(ast)] = dict;
  }
 }
 n.forEachChild(walk);
}
walk(ast);
assert.equal(dictionaries.en.size,dictionaries.ru.size);
const slots=(s:string)=>Array.from(s.matchAll(/\{[a-zA-Z0-9_]+\}/g),m=>m[0]).sort();
for(const [key,en] of dictionaries.en){
 const ru=dictionaries.ru.get(key);
 assert(ru && en.trim(),"Dictionary counterpart missing: "+key);
 assert.deepEqual(slots(key),slots(en));
 assert.deepEqual(slots(key),slots(ru));
}
for(const [lv,expectedEn,expectedRu] of samples) {
 assert.equal(translate("lv",lv),lv);
 const en=translate("en",lv),ru=translate("ru",lv);
 assert.equal(en,expectedEn,lv+" EN reviewed phrasing");
 assert.equal(ru,expectedRu,lv+" RU reviewed phrasing");
 assert.notEqual(en,lv,lv+" EN");
 assert.notEqual(ru,lv,lv+" RU");
 assert(!/[āčēģīķļņšūž]/i.test(en.replace(/Dārziņš/g,"")),"LV characters in EN "+lv);
 assert(/[А-Яа-яЁё]/.test(ru),"RU letter coverage "+lv);
}
const issues = [
 ["2. takts (Soprāns (C4–A5)): nots H6 atrodas ārpus balss diapazona.","Bar 2 (Soprano (C4–A5)): note H6 is outside the voice range.","Такт 2 (Сопрано (C4–A5)): нота H6 находится за пределами диапазона голоса."],
 ["3. taktī atstarpe starp soprānu un altu pārsniedz oktāvu (15 pustoņi).","Bar 3: spacing between soprano and alto exceeds an octave (15 semitones).","Такт 3: расстояние между сопрано и альтом превышает октаву (полутонов: 15)."],
 ["5. taktī aizliegtas paralēlas kvintas starp bass un tenor (C3-G3 -> D3-A3).","Bar 5: prohibited parallel fifths between bass and tenor (C3-G3 -> D3-A3).","Такт 5: недопустимые параллельные квинты между голосами «бас» и «тенор» (C3-G3 -> D3-A3)."],
 ["8. taktī (soprano): D7 septīmai (F4) jāatrisinās lejup par sekundes soli.","Bar 8 (soprano): the seventh of D7 (F4) must resolve down by a second.","Такт 8 (сопрано): септима D7 (F4) должна разрешаться вниз на секунду."],
 ["Periodam jābūt tonalitātē H-dur.","The period must be in B major.","Период должен быть в тональности Си мажор."],
 ["3. taktī (alto) ilgumu summa ir 12/16, bet taktsmēram 4/4 jābūt 16/16.","Bar 3 (alto): durations total 12/16; metre 4/4 requires 16/16.","Такт 3 (альт): сумма длительностей 12/16; размер 4/4 требует 16/16."],
 ["8. taktī slēptā kvinta malējās balsīs.","Bar 8: hidden fifth in the outer voices.","Такт 8: скрытая квинта в крайних голосах."],
 ["Neizdevās izveidot derīgu periodu. 2. takts ir atkārtots periodā.","Could not create a valid period. Bar 2 is duplicated in the period.","Не удалось создать корректный период. Такт 2 повторяется в периоде."],
];
for(const [lv,en,ru] of issues){
 assert.equal(localizePeriodIssue(lv,"lv"),lv);
 assert.equal(localizePeriodIssue(lv,"en"),en);
 assert.equal(localizePeriodIssue(lv,"ru"),ru);
}
console.log("General UI: "+dictionaries.en.size+" paired dictionary keys; "+samples.length+" selected UI phrases; "+issues.length+" period issue fixtures in three languages.");

const otherIssues = [
  "3. takts (alto): aizliegta melodiskā palielinātā sekunda (C4 -> Dis4).",
  "3. takts (soprano): aizliegts melodiskais tritons jeb palielinātā kvarta (C4 -> Fis4).",
  "7. takts (tenor): melodiskais lēciens pārsniedz oktāvu (14 pustoņi).",
  "Periodā jābūt tieši 8 taktīm (4+4 vai 8+8), bet ir 7.",
  "4. takts periodā trūkst vai ir nepareizi sanumurēts.",
  "1. taktī trūkst obligātās balss (alto).",
  "2. taktī režīmā \"bass_only\" nedrīkst būt balss \"soprano\".",
  "4. taktī basa uzdevumā pie harmonijas maiņām ieteicams norādīt funkciju (piem., T5/3, K6/4, D7).",
  "4. taktī (1. teikuma beigās) ieteicama pusbeigu kadence uz dominantes (D vai K6/4 -> D).",
  "Perioda pēdējai notij (8. taktī) jābūt tonikai (C-dur), nevis E4.",
  "Pārtrauktajā kadencē (8. taktī) pēc D vai D7 jāseko VI pakāpei.",
  "Pilnajā autentiskajā kadencē (8. taktī) basam jānoslēdzas uz tonikas pamattoņa.",
  "Pilnīgākai noslēguma kadencei (8. taktī) soprānam vēlams nonākt uz tonikas prīmas.",
  "5. taktī balsī alto nots F4 neatbilst harmoniskajai funkcijai T.",
  "7. taktī funkcijas D7 basa apvērsums neatbilst norādītajai funkcijai.",
  "2. taktī konstatēta balsu krustošanās (B=C3, T=E3, A=G3, S=E3).",
  "3. taktī atstarpe starp altu un tenoru pārsniedz oktāvu (13 pustoņi).",
  "3. taktī atstarpe starp tenoru un basu pārsniedz divas oktāvas.",
  "4. taktī aizliegtas paralēlas prīmas starp bass un tenor.",
  "4. taktī aizliegtas paralēlas oktāvas starp bass un soprano.",
  "5. taktī slēptā oktāva malējās balsīs.",
  "8. taktī (alto): VII7 septīmai (A4) jāatrisinās lejup par sekundes soli.",
  "8. taktī (tenor): vadošajam tonim (H3) jāatrisinās augšup par pustoni tonikā.",
  "Basam 1. teikuma beigās jāatbilst kadencei: puskadence uz dominantes pamatstāvoklī (piem., K6/4–D vai T–D).",
  "Jāskan perioda beigās: pilnā autentiskā kadence D (vai D7)–T, abi akordi pamatstāvoklī, soprānā noslēdzas uz tonikas.",
  "Periodam jāsaglabā izvēlētais grūtības līmenis.",
  "Pārējos brīvā teksta nosacījumus Maestro nevar pārbaudīt automātiski. Pārbaudi tos partitūrā.",
  "Prasītajā balsī nav frīģiskā tetrahorda: pustonis–tonis–tonis augšup vai apgrieztā secībā lejup.",
  "Periodā jāskan D7 pamatstāvoklī un vismaz vienam tā apvērsumam."
];
for(const lv of otherIssues) {
 assert.equal(localizePeriodIssue(lv,"lv"),lv);
 assert.notEqual(localizePeriodIssue(lv,"en"),lv,lv+" EN");
 assert.notEqual(localizePeriodIssue(lv,"ru"),lv,lv+" RU");
}
console.log(otherIssues.length+" additional validator message cases localized.");

assert.equal(PERIOD_KEY_OPTIONS.length,30);
for(const key of PERIOD_KEY_OPTIONS){
 assert.notEqual(translate("en",key),key);
 assert.notEqual(translate("ru",key),key);
}
assert.equal(translate("en","H-dur"),"B major");
assert.equal(translate("en","B-dur"),"B-flat major");
console.log("30 period key display labels verified; Latvian H/B distinction preserved");
