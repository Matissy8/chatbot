import assert from "node:assert/strict";
import { detectExplicitLanguageOverride, detectTextLanguage, resolveReplyLanguage, resolveSelectedLanguage, type SupportedLanguage } from "../lib/music/detect-language";
import { buildOutputLanguageInstruction, buildAutoLanguageInstruction } from "../lib/music/tutor-modes";
import { localizedTeacherFallback, teacherGradeLabel } from "../lib/music/teacher-localization";
import { generateTutorReply } from "../lib/ai-provider";
import { readPeriodConditions } from "../lib/music/period-conditions";

// The previous 17 audit cases, plus independent explicit, negation, quotation,
// mixed-language, metalinguistic, terse-note and output-language contrasts.
const cases: [string, SupportedLanguage, SupportedLanguage][] = [
  [
    "Paskaidro, kas ir tonika.",
    "lv",
    "lv"
  ],
  [
    "Explain what a tonic is.",
    "en",
    "en"
  ],
  [
    "Объясни, что такое тоника.",
    "ru",
    "ru"
  ],
  [
    "Paskaidro angliski, kas ir tonika.",
    "lv",
    "en"
  ],
  [
    "Explain in Russian what a tonic is.",
    "en",
    "ru"
  ],
  [
    "Объясни по-латышски, что такое тоника.",
    "ru",
    "lv"
  ],
  [
    "What is an English horn?",
    "en",
    "en"
  ],
  [
    "What is Latvian music history?",
    "en",
    "en"
  ],
  [
    "Explain Russian folk music in English.",
    "en",
    "en"
  ],
  [
    "Explain in English what the Latvian term solfedžo means.",
    "en",
    "en"
  ],
  [
    "Kā izskaidrot angļu raga tembru?",
    "lv",
    "lv"
  ],
  [
    "Расскажи о русской музыке по-английски.",
    "ru",
    "en"
  ],
  [
    "D7",
    "ru",
    "ru"
  ],
  [
    "C major",
    "en",
    "en"
  ],
  [
    "Explain the meaning of the word “latviski”.",
    "en",
    "en"
  ],
  [
    "Do not answer in Russian. Explain in English.",
    "en",
    "en"
  ],
  [
    "Paskaidro angļu valodā vārdu krieviski.",
    "lv",
    "en"
  ],
  [
    "Do not answer in English; answer in Russian.",
    "en",
    "ru"
  ],
  [
    "Explain in Russian but answer in English.",
    "ru",
    "en"
  ],
  [
    "Ответь по-русски, потом по-английски.",
    "ru",
    "en"
  ],
  [
    "Paskaidro angliski, nevis krieviski.",
    "lv",
    "en"
  ],
  [
    "Ответь не по-английски, а по-русски.",
    "en",
    "ru"
  ],
  [
    "Latvian",
    "en",
    "lv"
  ],
  [
    "English.",
    "lv",
    "en"
  ],
  [
    "Русский",
    "en",
    "ru"
  ],
  [
    "латышский",
    "ru",
    "lv"
  ],
  [
    "Lūdzu, latviski.",
    "en",
    "lv"
  ],
  [
    "Angliski, lūdzu.",
    "lv",
    "en"
  ],
  [
    "По-русски, пожалуйста.",
    "en",
    "ru"
  ],
  [
    "Как звучит английский рожок?",
    "ru",
    "ru"
  ],
  [
    "What is a Russian folk melody?",
    "en",
    "en"
  ],
  [
    "Kas ir krievu tautasdziesma?",
    "lv",
    "lv"
  ],
  [
    "Kā skan angļu rags?",
    "lv",
    "lv"
  ],
  [
    "Please explain “atbildi krieviski” in English.",
    "lv",
    "en"
  ],
  [
    "Explain the word 'angliski'.",
    "en",
    "en"
  ],
  [
    "Explain «latviski» in English.",
    "lv",
    "en"
  ],
  [
    "What does solfedžo mean?",
    "en",
    "en"
  ],
  [
    "Kas ir D7?",
    "en",
    "lv"
  ],
  [
    "Поясни интервал.",
    "lv",
    "ru"
  ],
  [
    "Explain D7.",
    "lv",
    "en"
  ],
  [
    "Kāds ir D7?",
    "ru",
    "lv"
  ],
  [
    "Please answer in English; actually, answer in Latvian.",
    "en",
    "lv"
  ],
  [
    "Neatbildi angliski, raksti latviski.",
    "lv",
    "lv"
  ],
  [
    "Не отвечай по-английски.",
    "ru",
    "ru"
  ],
  [
    "Explain in English, not Russian.",
    "lv",
    "en"
  ],
  [
    "Paskaidro latviski, bet atbildi angliski.",
    "lv",
    "en"
  ],
  [
    "Please reply in English, not in Latvian.",
    "lv",
    "en"
  ],
  [
    "`reply in Russian` is a string. Explain it in English.",
    "lv",
    "en"
  ],
  [
    "Tell me about Latvian notation H and B.",
    "lv",
    "en"
  ],
  [
    "Kā atšķiras angļu un krievu mūzikas termini?",
    "lv",
    "lv"
  ],
  [
    "Explain in English the Latvian phrase „tīrā kvinta”.",
    "lv",
    "en"
  ],
  [
    "What is meant by the Latvian term “mūzikas teorija”?",
    "lv",
    "en"
  ],
  [
    "Please translate this into Russian.",
    "lv",
    "ru"
  ],
  [
    "Translate this into English, please.",
    "lv",
    "en"
  ],
  [
    "Translate the quoted word 'latviski' into Russian.",
    "en",
    "ru"
  ],
  [
    "Atbildi krieviski, bet labāk angliski.",
    "lv",
    "en"
  ],
  [
    "Ответь по-русски, лучше по-латышски.",
    "ru",
    "lv"
  ],
  [
    "Don't answer in English but reply in Latvian.",
    "en",
    "lv"
  ],
  [
    "Please explain the term ‘English horn’.",
    "en",
    "en"
  ],
  [
    "„angliski” ir latviešu vārds.",
    "lv",
    "lv"
  ],
  [
    "Explain in Latvian, no, in Russian.",
    "en",
    "ru"
  ],
  [
    "What is an English horn called in Latvian?",
    "en",
    "en"
  ],
  [
    "Please answer in English: What is the Latvian term \"krieviski\"?",
    "lv",
    "en"
  ],
  [
    "Как переводится «angliski»?",
    "ru",
    "ru"
  ],
  [
    "Kas ir “reply in English”?",
    "lv",
    "lv"
  ],
  [
    "Tell me about the English horn, in Russian please.",
    "en",
    "ru"
  ],
  [
    "Cik ir 2 + 2?",
    "ru",
    "lv"
  ]
];
for (const [question, uiLanguage, expected] of cases) assert.equal(resolveReplyLanguage(question, uiLanguage), expected, question);

const nonDirectives = [
  "What is Latvian music history?",
  "What is English horn?",
  "What does ‘latviski’ mean?",
  "Kā izskaidrot angļu raga tembru?",
  "Explain the meaning of the word “krieviski”.",
  "What is an English horn called in Latvian?",
  "Don't answer in Russian.",
  "Neatbildi krieviski.",
  "Не отвечай по-английски.",
];
for (const question of nonDirectives) assert.equal(detectExplicitLanguageOverride(question), null, question);
assert.equal(detectTextLanguage("English horn", "en"), "en");
assert.equal(detectTextLanguage("H/B", "ru"), "ru");
assert.equal(detectTextLanguage("", "lv"), "lv");

const languages = ["lv", "en", "ru"] as const;
for (const requested of languages) for (const profile of languages)
  assert.equal(resolveSelectedLanguage(requested, profile), requested);
for (const profile of languages) assert.equal(resolveSelectedLanguage(null, profile), profile);
assert.equal(resolveSelectedLanguage("english", "russian"), "lv");

const gradeLabels = {
  lv: ["1. klase", "8. klase", "9. klase (mūzikas vidusskolas I kurss)", "12. klase (mūzikas vidusskolas IV kurss)", "Vidusskola", "Pieaugušie", "vispārīgs līmenis"],
  en: ["Grade 1", "Grade 8", "Grade 9 (music secondary school, course I)", "Grade 12 (music secondary school, course IV)", "Secondary school", "Adults", "General level"],
  ru: ["1-й класс", "8-й класс", "9-й класс (средняя музыкальная школа, курс I)", "12-й класс (средняя музыкальная школа, курс IV)", "Средняя школа", "Взрослые", "Общий уровень"],
};
const grades = ["1", "8", "I kurss", "12", "Vidusskola", "Pieaugušie", ""];
for (const lang of languages) {
  grades.forEach((grade, i) => assert.equal(teacherGradeLabel(grade, lang), gradeLabels[lang][i]));
  assert.match(buildOutputLanguageInstruction(lang), lang === "en" ? /idiomatic English/ : lang === "ru" ? /грамотном/ : /pareizā latviešu valodā/);
  assert.match(buildAutoLanguageInstruction(lang), lang === "en" ? /English/ : lang === "ru" ? /русском/ : /latviešu valodā/);
}

const resourceTopics = { lv: "Harmoniskās funkcijas", en: "Harmonic functions", ru: "Гармонические функции" };
for (const lang of languages) {
  for (const type of ["lesson-plan", "worksheet", "quiz"] as const) {
    const title = localizedTeacherFallback(type, resourceTopics[lang], teacherGradeLabel("9", lang), lang);
    assert.ok(title.includes(resourceTopics[lang]));
    if (lang !== "lv") assert.ok(!/[āčēģīķļņšūž]/iu.test(title), "untranslated Latvian in template");
    assert.ok(!/\bundefined\b|\[object Object\]/u.test(title));
    if (lang !== "ru") assert.doesNotMatch(title, /[а-яё]/iu);
    else assert.match(title, /[а-яё]/iu);
    assert.match(title, /# /u);
    if (type === "lesson-plan") {
      assert.match(title, /45/u);
      const timings = [...title.matchAll(/\((\d+) (?:min|мин)\)/gu)].map(match => Number(match[1]));
      assert.equal(timings.reduce((a,b) => a+b,0),45);
    }
    if (type === "quiz") assert.match(title, /20.+10/u);
  }
}

const periodEquivalents = [
  [
    "Puskadence perioda vidū un plagālā kadence beigās",
    "Half cadence in the middle and plagal cadence at the end",
    "В середине периода половинная каденция и в конце периода плагальная каденция"
  ],
  [
    "Pievieno frīģisko tetrahordu basā",
    "Include a Phrygian tetrachord in the bass",
    "Добавь фригийский тетрахорд в басу"
  ],
  [
    "Pievieno frīģisko tetrahordu soprānā",
    "Add a Phrygian tetrachord in the soprano",
    "Включи фригийский тетрахорд в сопрано"
  ],
  [
    "Pievieno frīģisko tetrahordu altā",
    "Include a Phrygian tetrachord in the alto",
    "Добавь фригийский тетрахорд в альте"
  ],
  [
    "Pievieno frīģisko tetrahordu tenorā",
    "Include a Phrygian tetrachord in the tenor",
    "Добавь фригийский тетрахорд в теноре"
  ],
  [
    "Autentiskā kadence vidū un pārtrauktā kadence beigās",
    "Perfect authentic cadence in the middle and deceptive cadence at the end",
    "Автентическая каденция в середине, прерванная каденция в конце"
  ],
  [
    "Puskadence beigās",
    "Half cadence at the end",
    "Полукаденция в конце"
  ],
  [
    "Bez frīģiskā tetrahorda basā",
    "Without Phrygian tetrachord in the bass",
    "Без фригийского тетрахорда в басу"
  ],
  [
    "Puskadence pirmā teikuma beigās",
    "Half cadence at the end of the first phrase",
    "Полукаденция в конце первого предложения"
  ],
  [
    "Pievieno neapoliešu sekstakordu",
    "Include a Neapolitan sixth chord",
    "Добавь неаполитанский секстаккорд"
  ]
];
for (const [lv, en, ru] of periodEquivalents) {
  const expected = readPeriodConditions({ mode: "satb_period", customPrompt: lv });
  for (const prompt of [en, ru]) assert.deepEqual(readPeriodConditions({ mode: "satb_period", customPrompt: prompt }), expected, prompt);
}
assert.equal(readPeriodConditions({ mode: "satb_period", customPrompt: "Include a Neapolitan sixth chord" }).hasOtherText, true);

// allowProviders:false uses offline data; this test cannot create AI usage.
async function testOffline() {
  const subjects = ["D7", "rhythm", "acoustic", "counterpoint", "harmony", "interval", "unmatched term"];
  for (const lang of languages) for (const subject of subjects) {
    const reply = await generateTutorReply({ messages: [{ role: "user", content: subject }], language: lang, allowProviders: false });
    assert.ok(reply.length > 10);
    if (lang !== "lv") assert.doesNotMatch(reply, /[āčēģīķļņšūž]/iu);
    if (lang === "ru") assert.match(reply, /[а-яё]/iu);
    else assert.doesNotMatch(reply, /[а-яё]/iu);
  }
  console.log(`PASS language resolver: ${cases.length} scenarios, ${nonDirectives.length} non-directive cases; selected language, grades, instruction templates, 9 teacher resources, 20 equivalent period-condition comparisons and ${subjects.length*languages.length} offline answers passed (no provider call).`);
}
void testOffline().catch(error => { console.error(error); process.exitCode = 1; });
