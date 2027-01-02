import type { Language } from "./i18n";
import type { Module, Subject } from "./learning-path-curriculum";

type Pair = readonly [en:string, ru:string];
const subjectLabels: Record<string, readonly [en:string, ru:string, descriptionEn:string, descriptionRu:string]> = {
  "solfedzo": [
    "Solfège",
    "Сольфеджио",
    "Develop your ear, sense of rhythm, musical memory and solfège skills.",
    "Развивай музыкальный слух, чувство ритма, музыкальную память и навыки сольфеджирования."
  ],
  "theory": [
    "Music theory",
    "Теория музыки",
    "From basic music notation to keys, intervals, chords and resolutions.",
    "От основ нотной грамоты до тональностей, интервалов, аккордов и их разрешений."
  ],
  "history": [
    "Music literature",
    "Музыкальная литература",
    "Explore instruments, genres, musical periods, composers and Latvian music.",
    "Познакомься с инструментами, жанрами, музыкальными эпохами, композиторами и музыкой Латвии."
  ],
  "harmony": [
    "Harmony",
    "Гармония",
    "Four-part writing, chord functions, cadences and harmonisation.",
    "Четырёхголосие, функции аккордов, каденции и гармонизация."
  ],
  "form": [
    "Musical form",
    "Музыкальная форма",
    "Motifs, phrases, periods and large-scale musical forms.",
    "Мотивы, фразы, периоды и крупные музыкальные формы."
  ],
  "instrumentation": [
    "Instrumentation",
    "Инструментовка",
    "Instruments, ranges, transposition and scores.",
    "Инструменты, диапазоны, транспозиция и партитуры."
  ]
};
const moduleLabels: Record<string, Pair> = {
  "solfedzo:pitch": [
    "High and low sounds",
    "Высокие и низкие звуки"
  ],
  "solfedzo:pulse": [
    "Pulse and sense of rhythm",
    "Пульс и чувство ритма"
  ],
  "solfedzo:note-repeat": [
    "Recognising melodic and rhythmic phrases",
    "Распознавание мелодических и ритмических фраз"
  ],
  "solfedzo:simple-meter": [
    "Rhythms in 2/4, 3/4 and 4/4",
    "Ритмы в размерах 2/4, 3/4 и 4/4"
  ],
  "solfedzo:step-leap": [
    "Ascending and descending motion, steps and leaps",
    "Восходящее и нисходящее движение, поступенное движение и скачки"
  ],
  "solfedzo:scale": [
    "Scales and scale degrees",
    "Гамма и ступени"
  ],
  "solfedzo:rhythm-notes": [
    "Rhythmic values, rests and dotted rhythms",
    "Ритмические длительности, паузы и пунктирный ритм"
  ],
  "solfedzo:interval-begin": [
    "Intervals, melodic and harmonic aural skills",
    "Интервалы, мелодический и гармонический слух"
  ],
  "solfedzo:keys-degrees": [
    "Keys, stable and unstable scale degrees",
    "Тональности, устойчивые и неустойчивые ступени"
  ],
  "solfedzo:compound-meter": [
    "3/8, 6/8 and rhythmic groupings",
    "Размеры 3/8, 6/8 и ритмические группы"
  ],
  "solfedzo:triad": [
    "Recognising major and minor triads by ear",
    "Распознавание мажорных и минорных трезвучий на слух"
  ],
  "solfedzo:interval-all": [
    "Intervals within an octave",
    "Интервалы в пределах октавы"
  ],
  "solfedzo:triads-inversions": [
    "Recognising triad types and inversions by ear",
    "Распознавание видов трезвучий и их обращений на слух"
  ],
  "solfedzo:rhythm-advanced": [
    "Dotted rhythms, triplets and syncopation",
    "Пунктирные ритмы, триоли и синкопы"
  ],
  "solfedzo:interval-resolutions": [
    "The tritone and widening or narrowing of intervals",
    "Тритон, расширение и сужение интервалов"
  ],
  "solfedzo:seventh": [
    "Recognising the dominant seventh chord (D7), its inversions and diminished seventh chords by ear",
    "Распознавание доминантсептаккорда (D7), его обращений и уменьшённых септаккордов на слух"
  ],
  "solfedzo:sequences": [
    "Sequences of two intervals",
    "Последовательности из двух интервалов"
  ],
  "solfedzo:dictation": [
    "Preparation for rhythmic and melodic dictation",
    "Подготовка к ритмическому и мелодическому диктанту"
  ],
  "solfedzo:final": [
    "Final skills assessment",
    "Итоговая проверка навыков"
  ],
  "solfedzo:high-compound": [
    "Recognising compound intervals up to a tenth by ear",
    "Распознавание составных интервалов до децимы на слух"
  ],
  "solfedzo:high-degrees": [
    "Recognising scale degrees in major and harmonic minor",
    "Распознавание ступеней мажора и гармонического минора на слух"
  ],
  "solfedzo:high-sevenths": [
    "Recognising seventh-chord types by ear",
    "Распознавание видов септаккордов на слух"
  ],
  "solfedzo:high-functions": [
    "Sequences of tonal functions",
    "Последовательности тональных функций"
  ],
  "solfedzo:high-sequences": [
    "Interval sequences and musical memory",
    "Последовательности интервалов и музыкальная память"
  ],
  "solfedzo:high-rhythm": [
    "Sixteenth notes and rhythm performance practice",
    "Шестнадцатые ноты и практические упражнения по ритму"
  ],
  "solfedzo:high-summary": [
    "Advanced mixed ear-training assessment",
    "Итоговая углублённая проверка слуховых навыков"
  ],
  "theory:notes": [
    "Note names and melodic directions",
    "Названия нот и направления мелодии"
  ],
  "theory:letter-names": [
    "Letter names of notes",
    "Буквенные обозначения звуков"
  ],
  "theory:staff": [
    "The staff and treble clef",
    "Нотный стан и скрипичный ключ"
  ],
  "theory:duration": [
    "Note values and rests",
    "Длительности нот и паузы"
  ],
  "theory:alterations": [
    "Tones, semitones and accidentals",
    "Тоны, полутоны и знаки альтерации"
  ],
  "theory:meter": [
    "Time signatures and rhythmic patterns",
    "Размер и ритмический рисунок"
  ],
  "theory:major": [
    "The major scale and stable scale degrees",
    "Мажорный лад и устойчивые ступени"
  ],
  "theory:minor": [
    "Natural, harmonic and melodic minor",
    "Натуральный, гармонический и мелодический минор"
  ],
  "theory:interval": [
    "Interval size and quality",
    "Величина и качество интервалов"
  ],
  "theory:key-signatures": [
    "Keys and key signatures",
    "Тональности и ключевые знаки"
  ],
  "theory:triad": [
    "Triad types and inversions",
    "Виды трезвучий и их обращения"
  ],
  "theory:functions": [
    "Tonic, subdominant and dominant (T, S, D) in a key",
    "Тоника, субдоминанта и доминанта (T, S, D) в тональности"
  ],
  "theory:interval-resolutions": [
    "The tritone and characteristic intervals",
    "Тритон и характерные интервалы"
  ],
  "theory:seventh": [
    "The dominant seventh chord and its inversions (D7)",
    "Доминантсептаккорд (D7) и его обращения"
  ],
  "theory:leading-seventh": [
    "Chords on scale degree VII and their resolutions",
    "Аккорды VII ступени и их разрешения"
  ],
  "theory:advanced-keys": [
    "Key signatures with up to four sharps or flats; extension to seven",
    "Тональности до четырёх знаков; дополнительно до семи"
  ],
  "theory:forms-terms": [
    "Terms, musical language and fundamentals of form",
    "Термины, музыкальный язык и основы формы"
  ],
  "theory:final": [
    "Final theory assessment",
    "Итоговая проверка по теории музыки"
  ],
  "theory:compound-intervals": [
    "Compound intervals and enharmonic spelling",
    "Составные интервалы и энгармонические обозначения"
  ],
  "theory:modes": [
    "Diatonic modes",
    "Диатонические лады"
  ],
  "theory:extended-harmony": [
    "Seventh-chord types and ninth chords",
    "Виды септаккордов и нонаккорд"
  ],
  "theory:rhythm-complex": [
    "Asymmetric metres, triplets and polyrhythm",
    "Асимметричные размеры, триоли и полиритмия"
  ],
  "theory:advanced-summary": [
    "Advanced theory assessment",
    "Углублённая проверка по теории музыки"
  ],
  "history:elements": [
    "How can we describe music?",
    "Как охарактеризовать музыку?"
  ],
  "history:instruments": [
    "Instrument families and choral voice groups",
    "Семейства инструментов и группы хоровых голосов"
  ],
  "history:genres": [
    "Genres, means of expression and fundamentals of form",
    "Жанры, средства выразительности и основы формы"
  ],
  "history:folk": [
    "Latvian traditional music",
    "Латышская традиционная музыка"
  ],
  "history:early": [
    "Early music, the Middle Ages and the Renaissance",
    "Древняя музыка, Средневековье и Возрождение"
  ],
  "history:baroque": [
    "The Baroque: Bach, Handel and Vivaldi",
    "Барокко: Бах, Гендель и Вивальди"
  ],
  "history:classical": [
    "The Classical period: Haydn, Mozart and Beethoven",
    "Классицизм: Гайдн, Моцарт и Бетховен"
  ],
  "history:romantic": [
    "Romanticism: Schubert, Chopin and Liszt",
    "Романтизм: Шуберт, Шопен и Лист"
  ],
  "history:opera": [
    "Opera, ballet and national styles",
    "Опера, балет и национальные стили"
  ],
  "history:latvia": [
    "The development of Latvian professional music",
    "Развитие латышской профессиональной музыки"
  ],
  "history:modern": [
    "20th-century and contemporary music",
    "Музыка XX века и современная музыка"
  ],
  "history:listening": [
    "Preparing for stylistic and listening analysis",
    "Подготовка к анализу стилей и музыки на слух"
  ],
  "history:high-old": [
    "Antiquity, the Middle Ages, the Renaissance and the Baroque: in-depth study",
    "Античность, Средневековье, Возрождение и барокко: углублённое изучение"
  ],
  "history:high-classical": [
    "Viennese Classicism and the development of musical forms",
    "Венский классицизм и развитие музыкальных форм"
  ],
  "history:high-romantic": [
    "Romanticism, opera and national styles",
    "Романтизм, опера и национальные стили"
  ],
  "history:high-modern": [
    "Late Romanticism and the development of 20th-century styles",
    "Поздний романтизм и развитие стилей XX века"
  ],
  "history:high-latvia": [
    "Latvian professional music and the present day",
    "Профессиональная музыка Латвии и современность"
  ],
  "harmony:satb": [
    "Four-part writing: SATB, spacing and voice leading",
    "Четырёхголосие: SATB, расположение и голосоведение"
  ],
  "harmony:triad-connections": [
    "Connecting the primary-function triads",
    "Соединение трезвучий главных функций"
  ],
  "harmony:cadence": [
    "Cadences and the cadential six-four chord (K64)",
    "Каденции и кадансовый квартсекстаккорд (K64)"
  ],
  "harmony:sevenths": [
    "D7, SII7 and chord inversions",
    "D7, SII7 и обращения аккордов"
  ],
  "harmony:secondary-dominants": [
    "Double dominant and tonicisation",
    "Двойная доминанта и отклонения"
  ],
  "harmony:modulation": [
    "Modulation and common chords",
    "Модуляция и общие аккорды"
  ],
  "harmony:chromatic": [
    "Chromatic chords and the Neapolitan sixth chord",
    "Хроматические аккорды и неаполитанский секстаккорд"
  ],
  "harmony:period-analysis": [
    "Analysing the harmonisation of a musical period",
    "Анализ гармонизации периода"
  ],
  "form:period": [
    "Motif, phrase, sentence and period",
    "Мотив, фраза, предложение и период"
  ],
  "form:small": [
    "Simple binary and ternary forms; compound ternary form",
    "Простая двухчастная и трёхчастная формы; сложная трёхчастная форма"
  ],
  "form:rondo-variations": [
    "Rondo, variations and ostinato",
    "Рондо, вариации и остинато"
  ],
  "form:sonata": [
    "Sonata form and cycles",
    "Сонатная форма и циклы"
  ],
  "form:analysis-summary": [
    "Comprehensive form analysis",
    "Комплексный анализ музыкальной формы"
  ],
  "instrumentation:families-score": [
    "Instrument families and score layout",
    "Семейства инструментов и строение партитуры"
  ],
  "instrumentation:transposition": [
    "Transposing instruments and concert pitch",
    "Транспонирующие инструменты и звучащая высота"
  ],
  "instrumentation:technique": [
    "Registers, articulation and playing techniques",
    "Регистры, артикуляция и приёмы игры"
  ],
  "instrumentation:arrangement": [
    "Arrangement, timbre and balance",
    "Аранжировка, тембр и баланс"
  ]
};
export function learningSubjectTitle(subject:Subject,language:Language):string {
  const values=subjectLabels[subject.id];
  return language==="lv"||!values?subject.title:values[language==="en"?0:1];
}
export function learningSubjectDescription(subject:Subject,language:Language):string {
  const values=subjectLabels[subject.id];
  return language==="lv"||!values?subject.description:values[language==="en"?2:3];
}
export function learningModuleTitle(key:string,module:Module,language:Language):string {
  const values=moduleLabels[key];
  return language==="lv"||!values?module.title:values[language==="en"?0:1];
}
export function hasLearningModuleLocalization(key:string):boolean{return Object.hasOwn(moduleLabels,key)}
export function hasLearningSubjectLocalization(id:string):boolean{return Object.hasOwn(subjectLabels,id)}

const labels = {
  "accountDisabled":["Konta mācību ceļš vēl nav ieslēgts.","The account-based learning path is not available yet.","Учебный маршрут для аккаунта пока недоступен."],
  "sessionExpired":["Sesija ir beigusies. Pieslēdzies vēlreiz.","Your session has ended. Please sign in again.","Сеанс завершён. Войди снова."],
  "verifiedProgressFailed":["Neizdevās ielādēt pārbaudīto mācību progresu.","Could not load your verified learning progress.","Не удалось загрузить подтверждённый учебный прогресс."],
  "invalidAssessment":["Nederīgi pārbaudes dati.","Invalid assessment data.","Некорректные данные проверки."],
  "startKnowledgeFailed":["Neizdevās sākt zināšanu pārbaudi.","Could not start the knowledge assessment.","Не удалось начать проверку знаний."],
  "invalidAnswers":["Nederīgas atbildes.","Invalid answers.","Некорректные ответы."],
  "assessmentExpired":["Pārbaudes sesija beigusies. Sāc tēmu no jauna.","The assessment session has ended. Restart the topic.","Сеанс проверки завершён. Начни тему заново."],
  "answersIncomplete":["Pārbaudei ir nederīgas vai nepilnīgas atbildes.","The assessment has invalid or incomplete answers.","В проверке есть некорректные или неполные ответы."],
  "timeout":["Atbilde aizņem pārāk ilgu laiku. Mēģini vēlreiz.","The response is taking too long. Please try again.","Ответ приходит слишком долго. Попробуй ещё раз."],
  "network":["Nav savienojuma ar serveri. Pārbaudi internetu un mēģini vēlreiz.","Cannot connect to the server. Check your internet connection and try again.","Нет соединения с сервером. Проверь интернет и попробуй ещё раз."],
  "server":["Servera kļūda. Mēģini vēlreiz pēc brīža.","Server error. Try again in a moment.","Ошибка сервера. Попробуй ещё раз через некоторое время."],
  "allStages": [
    "Visi posmi",
    "All stages",
    "Все этапы"
  ],
  "beginnerStage": [
    "Sagatavošanas klase – 4. klase",
    "Preparatory class – Grade 4",
    "Подготовительный класс — 4-й класс"
  ],
  "middleStage": [
    "5.–8. klase",
    "Grades 5–8",
    "5–8-е классы"
  ],
  "highStage": [
    "9.–12. klase (I–IV kurss)",
    "Grades 9–12 (Years I–IV)",
    "9–12-е классы (I–IV курсы)"
  ],
  "prepGrade": [
    "Sagatavošanas klase",
    "Preparatory class",
    "Подготовительный класс"
  ],
  "introGrade": [
    "Ievads",
    "Introduction",
    "Введение"
  ],
  "grade": [
    "{grade}. klase",
    "Grade {grade}",
    "{grade}-й класс"
  ],
  "highGrade": [
    "{grade}. klase ({year} kurss)",
    "Grade {grade} (Year {year})",
    "{grade}-й класс ({year} курс)"
  ],
  "invalidProgress": [
    "Nederīgi progresa dati. Mēģini vēlreiz.",
    "Invalid progress data. Please try again.",
    "Получены некорректные данные о прогрессе. Попробуй ещё раз."
  ],
  "loadProgressError": [
    "Neizdevās ielādēt progresu.",
    "Could not load your progress.",
    "Не удалось загрузить твой прогресс."
  ],
  "loadingProgress": [
    "Ielādē pārbaudīto konta progresu…",
    "Loading your verified account progress…",
    "Загружаем подтверждённый прогресс твоего аккаунта…"
  ],
  "progressBlocked": [
    "Teoriju vari lasīt arī tagad; konta pārbaudes varēsi sākt, kad progress būs ielādēts.",
    "You can read the theory now. You will be able to start account-based assessments once your progress has loaded.",
    "Теорию можно читать уже сейчас. Проверочные задания для аккаунта станут доступны после загрузки прогресса."
  ],
  "retry": [
    "Mēģināt vēlreiz",
    "Try again",
    "Попробовать ещё раз"
  ],
  "expires": [
    "Konta pārbaudes sesija pēc 90 minūtēm bez iesniegtas pārbaudes var beigties; ja serveris norāda, sāc tēmu no jauna.",
    "Your account assessment session may expire if you do not submit an assessment within 90 minutes. If prompted by the server, restart the topic.",
    "Сеанс проверки в аккаунте может завершиться, если не отправить результат в течение 90 минут. Если сервер предложит, начни тему заново."
  ],
  "resumeTopic": [
    "Turpināt nepabeigto tēmu",
    "Resume the unfinished topic",
    "Продолжить незавершённую тему"
  ],
  "startPractice": [
    "Sākt praktiskos uzdevumus",
    "Start practice exercises",
    "Начать практические задания"
  ],
  "backToPath": [
    "Atpakaļ pie mācību ceļa",
    "Back to the learning path",
    "Вернуться к учебному маршруту"
  ],
  "subjects": [
    "Priekšmeti",
    "Subjects",
    "Предметы"
  ],
  "path": [
    "Mācību ceļš",
    "Learning path",
    "Учебный маршрут"
  ],
  "pathPreview": [
    "Mācību ceļš · priekšskatījums",
    "Learning path · preview",
    "Учебный маршрут · предварительная версия"
  ],
  "assessedAvailable": [
    "Pārbaudītas pieejamās tēmas",
    "Available topics assessed",
    "Проверенные доступные темы"
  ],
  "subjectProgress": [
    "Priekšmeta “{subject}” progress",
    "Progress in {subject}",
    "Прогресс по предмету «{subject}»"
  ],
  "availableNote": [
    "Pieejamo tēmu skaits: {available}; plānoto tēmu skaits: {total}. Klašu sadalījums ir Maestro ieteicamais līmenis, nevis oficiālā skolas programma.",
    "Available topics: {available}; planned topics: {total}. Grade levels are Maestro's recommendations, not an official school curriculum.",
    "Доступно тем: {available}; запланировано: {total}. Распределение по классам отражает рекомендованные уровни Maestro, а не официальную школьную программу."
  ],
  "stage": [
    "Mācību posms",
    "Learning stage",
    "Этап обучения"
  ],
  "gradeYear": [
    "Klase / kurss",
    "Grade / year",
    "Класс / курс"
  ],
  "chooseGrade": [
    "Klases izvēle",
    "Choose a grade",
    "Выбор класса"
  ],
  "allGrades": [
    "Visas klases",
    "All grades",
    "Все классы"
  ],
  "assessedCount": [
    "Pārbaudītas tēmas: {passed} / {total}",
    "Topics assessed: {passed} / {total}",
    "Проверено {passed} из {total}"
  ],
  "passed": [
    "Pārbaude nokārtota",
    "Assessment passed",
    "Проверка пройдена"
  ],
  "recommended": [
    "Ieteiktais nākamais solis · teorija, treniņš un pārbaude",
    "Recommended next step · theory, practice and assessment",
    "Рекомендуемый следующий шаг · теория, тренировка и проверка"
  ],
  "theoryPracticeAssessment": [
    "Teorija, treniņš un zināšanu pārbaude",
    "Theory, practice and knowledge assessment",
    "Теория, тренировка и проверка знаний"
  ],
  "developing": [
    "Saturs izstrādē",
    "Content in development",
    "Материал в разработке"
  ],
  "readTheory": [
    "Lasīt teoriju",
    "Read the theory",
    "Читать теорию"
  ],
  "resume": [
    "Turpināt",
    "Resume",
    "Продолжить"
  ],
  "repeat": [
    "Atkārtot",
    "Repeat",
    "Повторить"
  ],
  "start": [
    "Sākt",
    "Start",
    "Начать"
  ],
  "soon": [
    "Drīzumā",
    "Coming soon",
    "Скоро"
  ],
  "extraPractice": [
    "Papildu praktiskais treniņš",
    "Additional practice",
    "Дополнительная тренировка"
  ],
  "extraPracticeText": [
    "Izmanto Maestro esošos uzdevumus patstāvīgai praksei. Šie uzdevumi automātiski nepabeidz mācību tēmu.",
    "Use Maestro's existing exercises for independent practice. These exercises do not automatically complete a learning topic.",
    "Используй существующие задания Maestro для самостоятельной практики. Эти задания не приводят к автоматическому завершению темы."
  ],
  "openHarmony": [
    "Atvērt harmonizācijas uzdevumus",
    "Open harmonisation exercises",
    "Открыть задания по гармонизации"
  ],
  "openEarTraining": [
    "Atvērt dzirdes treniņu",
    "Open ear training",
    "Открыть тренировку слуха"
  ],
  "pathRecommendation": [
    "Šis ir Maestro ieteicamais mācību ceļš. Ne visas izpildījuma prasmes iespējams automātiski novērtēt.",
    "This is Maestro's recommended learning path. Not all performance skills can be assessed automatically.",
    "Это рекомендованный учебный маршрут Maestro. Не все исполнительские навыки можно оценить автоматически."
  ],
  "maestroStudy": [
    "Maestro · mācības",
    "Maestro · learning",
    "Maestro · обучение"
  ],
  "maestroTest": [
    "Maestro · testa versija",
    "Maestro · test version",
    "Maestro · тестовая версия"
  ],
  "paths": [
    "Mācību ceļi",
    "Learning paths",
    "Учебные маршруты"
  ],
  "chooseSubject": [
    "Izvēlies priekšmetu un mācies savā tempā. No sagatavošanas klases līdz 12. klasei (IV kursam). Priekšmetus un mācību posmus vari mainīt jebkurā brīdī.",
    "Choose a subject and learn at your own pace, from the preparatory class to Grade 12 (Year IV). You can change subjects and learning stages at any time.",
    "Выбирай предмет и учись в своём темпе: от подготовительного класса до 12-го класса (IV курса). Предметы и этапы обучения можно менять в любое время."
  ],
  "availableAssessed": [
    "Pieejamās tēmas pārbaudītas: {passed} / {total}",
    "Available topics assessed: {passed} / {total}",
    "Проверено доступных тем: {passed} из {total}"
  ],
  "openPath": [
    "Atvērt mācību ceļu",
    "Open learning path",
    "Открыть учебный маршрут"
  ],
  "later": [
    "Plānots vēlāk",
    "Planned for later",
    "Запланировано на будущее"
  ],
  "accountNotice": [
    "Pabeigtās pārbaudes saglabājas tavā kontā pēc vērtēšanas serverī.",
    "Completed assessments are saved to your account after server-side grading.",
    "Завершённые проверки сохраняются в аккаунте после оценки на сервере."
  ],
  "previewNotice": [
    "Šis ir priekšskatījums. Pārbaudes rezultāti šajā pārlūka sesijā glabājas lokāli, XP un konta progress nemainās.",
    "This is a preview. Assessment results are stored locally during this browser session; XP and account progress are not affected.",
    "Это предварительная версия. Результаты проверок хранятся локально в течение сеанса браузера; XP и прогресс аккаунта не изменяются."
  ],
  "availabilityNotice": [
    "Gatavās tēmas ir atzīmētas atsevišķi; paredzētās tēmas vēl nav pabeigtas.",
    "Available topics are marked separately; planned topics are not yet finished.",
    "Готовые темы отмечены отдельно; запланированные темы ещё не завершены."
  ],
  "startFailed": [
    "Neizdevās sākt pārbaudi.",
    "Could not start the assessment.",
    "Не удалось начать проверку."
  ],
  "submitFailed": [
    "Neizdevās pārbaudīt atbildes.",
    "Could not check the answers.",
    "Не удалось проверить ответы."
  ],
  "invalidRemote": [
    "Servera pārbaudes dati neatbilst tēmas jautājumu bankai. Mēģini vēlreiz; ja kļūda atkārtojas, atgriezies teorijā.",
    "Server assessment data does not match the topic's question bank. Try again; if the error recurs, return to the theory.",
    "Данные проверки на сервере не соответствуют банку вопросов темы. Попробуй ещё раз; если ошибка повторится, вернись к теории."
  ],
  "restart": [
    "Sākt vēlreiz",
    "Start again",
    "Начать заново"
  ],
  "restartConfirm": [
    "Vai sākt no jauna? Šīs tēmas nepabeigtās atbildes un pārbaudes progress tiks zaudēts. Jau pabeigtu tēmu rezultāti paliks.",
    "Start again? The unfinished answers and assessment progress for this topic will be lost. Results from already completed topics will remain.",
    "Начать заново? Незавершённые ответы и ход проверки по этой теме будут потеряны. Результаты уже завершённых тем сохранятся."
  ],
  "continueDraft": [
    "Turpināt iesākto",
    "Continue where you left off",
    "Продолжить с текущего места"
  ],
  "restartConfirmButton": [
    "Sākt no jauna",
    "Start over",
    "Начать заново"
  ],
  "phases": [
    "Mācību posmi",
    "Learning phases",
    "Этапы обучения"
  ],
  "phaseTheory": [
    "1. Teorija",
    "1. Theory",
    "1. Теория"
  ],
  "phasePractice": [
    "2. Treniņš",
    "2. Practice",
    "2. Тренировка"
  ],
  "phaseAssessment": [
    "3. Pārbaude",
    "3. Assessment",
    "3. Проверка"
  ],
  "reviewTheory": [
    "Pārskatīt teoriju",
    "Review the theory",
    "Повторить теорию"
  ],
  "readyPractice": [
    "Kad esi gatavs, nostiprini zināšanas treniņā ar skaidrojumiem.",
    "When you are ready, consolidate your knowledge with explained practice exercises.",
    "Когда будешь готов, закрепи знания с помощью тренировочных заданий с пояснениями."
  ],
  "reviewMistakes": [
    "Kļūdu atkārtošana",
    "Reviewing mistakes",
    "Разбор ошибок"
  ],
  "guidedPractice": [
    "Treniņš ar skaidrojumiem",
    "Practice with explanations",
    "Тренировка с пояснениями"
  ],
  "independentAssessment": [
    "Patstāvīga zināšanu pārbaude",
    "Independent knowledge assessment",
    "Самостоятельная проверка знаний"
  ],
  "questionCount": [
    "Uzdevums {index} no {total}",
    "Question {index} of {total}",
    "Задание {index} из {total}"
  ],
  "assessmentNotice": [
    "Šī ir pašpārbaude: atbildes un skaidrojumi netiek parādīti līdz posma beigām. Vajadzības gadījumā atgriezies teorijā.",
    "This is a self-assessment: answers and explanations are not shown until the end of the phase. Return to the theory if necessary.",
    "Это самопроверка: ответы и пояснения не показываются до завершения этапа. При необходимости вернись к теории."
  ],
  "assessmentProgress": [
    "Uzdevumu progress: {index} no {total}",
    "Question progress: {index} of {total}",
    "Выполнено заданий: {index} из {total}"
  ],
  "correct": [
    "Pareizi!",
    "Correct!",
    "Верно!"
  ],
  "practiceMore": [
    "Vēl jāpatrenējas.",
    "Keep practising.",
    "Нужно ещё потренироваться."
  ],
  "correctAnswer": [
    "Pareizā atbilde: {answer}",
    "Correct answer: {answer}",
    "Правильный ответ: {answer}"
  ],
  "checking": [
    "Pārbauda…",
    "Checking…",
    "Проверяем…"
  ],
  "finishPhase": [
    "Pabeigt posmu",
    "Finish the phase",
    "Завершить этап"
  ],
  "nextQuestion": [
    "Nākamais uzdevums",
    "Next question",
    "Следующее задание"
  ],
  "confirmAnswer": [
    "Apstiprināt atbildi",
    "Confirm answer",
    "Подтвердить ответ"
  ],
  "needsPractice": [
    "Vēl jānostiprina zināšanas",
    "More practice is needed",
    "Нужно ещё закрепить знания"
  ],
  "firstCheck": [
    "Pirmajā pārbaudē {first} / {total}. Nepabeigtās prasmes: {missed}.",
    "First assessment: {first} / {total}. Skills still to master: {missed}.",
    "Первая проверка: {first} / {total}. Навыки, которые нужно закрепить: {missed}."
  ],
  "reviewAndRetry": [
    "Atkārtot kļūdas un pārbaudīt vēlreiz",
    "Review mistakes and try again",
    "Разобрать ошибки и пройти проверку ещё раз"
  ],
  "retryNotice": [
    "Atkārtošanas pārbaudē izmanto citus piemērus; ja tie jau izmantoti, tie var atkārtoties. Tēma nav pabeigta, kamēr visas pārbaudītās prasmes nav pareizi izpildītas.",
    "The retry assessment uses different examples; they may repeat if they have already been used. The topic is complete only when all assessed skills have been demonstrated correctly.",
    "При повторной проверке используются другие примеры; если все они уже были использованы, они могут повторяться. Тема завершена только после правильного выполнения заданий по всем проверяемым навыкам."
  ],
  "passedExclaim": [
    "Pārbaude nokārtota!",
    "Assessment passed!",
    "Проверка пройдена!"
  ],
  "doneSummary": [
    "Pirmais mēģinājums {first} / {total}. Visas šīs tēmas pārbaudītās prasmes izpildītas pareizi.",
    "First attempt: {first} / {total}. You have demonstrated all the assessed skills for this topic correctly.",
    "Первая попытка: {first} / {total}. Все задания по проверяемым навыкам этой темы выполнены правильно."
  ],
  "repeatTopic": [
    "Atkārtot tēmu",
    "Repeat the topic",
    "Повторить тему"
  ],
  "staffLine": [
    "Vijoles atslēgas līnijkopa; nots uz {line}. līnijas no apakšas",
    "Staff in treble clef; note on line {line} from the bottom",
    "Нотный стан со скрипичным ключом; нота на {line}-й линейке снизу"
  ],
  "staffSpace": [
    "Vijoles atslēgas līnijkopa; nots {space}. atstarpē no apakšas",
    "Staff in treble clef; note in space {space} from the bottom",
    "Нотный стан со скрипичным ключом; нота в {space}-м промежутке снизу"
  ],
  "playing": [
    "Atskaņo…",
    "Playing…",
    "Воспроизведение…"
  ],
  "listenAgain": [
    "Klausīties vēlreiz",
    "Listen again",
    "Прослушать ещё раз"
  ],
  "listenExample": [
    "Noklausīties piemēru",
    "Listen to the example",
    "Прослушать пример"
  ],
  "playbackFailed": [
    "Neizdevās atskaņot. Mēģini vēlreiz.",
    "Could not play the audio. Please try again.",
    "Не удалось воспроизвести звук. Попробуй ещё раз."
  ],
  "enterNumberSelf": [
    "Ieraksti skaitli pats",
    "Enter the number yourself",
    "Введи число самостоятельно"
  ],
  "enterNumber": [
    "Ieraksti skaitli",
    "Enter a number",
    "Введи число"
  ],
  "decimalHint": [
    "Izmanto skaitli; decimāldaļai komatu vai punktu.",
    "Enter a number; use a comma or a point as the decimal separator.",
    "Введи число; в качестве десятичного разделителя можно использовать запятую или точку."
  ],
  "chooseAnswer": [
    "Izvēlies atbildi",
    "Choose an answer",
    "Выбери ответ"
  ],
  "rhythmScoreFailed": [
    "Neizdevās novērtēt ritma sitienus. Mēģini vēlreiz.",
    "Could not assess the rhythm taps. Please try again.",
    "Не удалось оценить ритмические удары. Попробуй ещё раз."
  ],
  "rhythmCountFailed": [
    "Neizdevās atskaņot ievadskaitījumu. Mēģini vēlreiz.",
    "Could not play the count-in. Please try again.",
    "Не удалось воспроизвести отсчёт. Попробуй ещё раз."
  ],
  "rhythmPerform": [
    "Ritmu izpildi pats",
    "Perform the rhythm yourself",
    "Исполни ритм самостоятельно"
  ],
  "rhythmDescription": [
    "Brīvprātīgs vienas rokas izmēģinājums ar taustiņu vai skārienu. Pēc ievadskaitījuma ekrāns nerāda, kurā brīdī sist.",
    "Optional one-handed exercise using a key or touch. After the count-in, the screen does not show when to tap.",
    "Необязательное упражнение для одной руки с помощью клавиши или касания. После отсчёта экран не подсказывает, когда делать удар."
  ],
  "tempo": [
    "Temps (ceturtdaļnots minūtē)",
    "Tempo (quarter notes per minute)",
    "Темп (четвертных нот в минуту)"
  ],
  "rhythmInstructions": [
    "Izlasi un iegaumē ritmu. Noklausies ievadskaitījumu, tad izpildi visu takti. Uz katru nots sākumu nospied atstarpes taustiņu vai ritma pogu; pauzē nesit. Skaņas turēšanas ilgumu šis izmēģinājums nevērtē.",
    "Read and memorise the rhythm. Listen to the count-in, then perform the whole bar. At the start of each note, press Space or tap the rhythm button; do not tap during rests. This exercise does not assess how long you hold each note.",
    "Прочитай и запомни ритм. Прослушай отсчёт, затем исполни весь такт. В начале каждой ноты нажимай пробел или кнопку ритма; во время пауз не нажимай. Продолжительность удержания нот в этом упражнении не оценивается."
  ],
  "startCount": [
    "Sākt ar ievadskaitījumu",
    "Start with count-in",
    "Начать с отсчёта"
  ],
  "stop": [
    "Apstāties",
    "Stop",
    "Остановить"
  ],
  "listenCount": [
    "Klausies ievadskaitījumu…",
    "Listen to the count-in…",
    "Слушай отсчёт…"
  ],
  "performNow": [
    "Izpildi ritmu pats",
    "Perform the rhythm yourself",
    "Исполни ритм самостоятельно"
  ],
  "tapRhythm": [
    "Sit ritmu · Space",
    "Tap the rhythm · Space",
    "Отбивай ритм · Пробел"
  ],
  "tapsCount": [
    "Reģistrēti sitieni: {count}",
    "Taps recorded: {count}",
    "Зарегистрировано ударов: {count}"
  ],
  "trialResult": [
    "Izmēģinājuma rezultāts",
    "Practice result",
    "Результат упражнения"
  ],
  "tapResult": [
    "Precīzi nošu sākumi: {matched}; izlaisti: {missed}; lieki: {extra}.",
    "Accurate note starts: {matched}; missed: {missed}; extra taps: {extra}.",
    "Точных совпадений с началом нот: {matched}; пропущено: {missed}; лишних ударов: {extra}."
  ],
  "meanError": [
    "Vidējā absolūtā laika novirze: {mean} ms.",
    "Mean absolute timing deviation: {mean} ms.",
    "Среднее абсолютное отклонение по времени: {mean} мс."
  ],
  "timingDisclaimer": [
    "Tikai aptuvens ritma sākumu treniņa vērtējums; ierīces audio un ievades aizture var ietekmēt rezultātu. Šis izmēģinājums neietekmē XP, tēmas pabeigšanu vai skolas vērtējumu.",
    "This is only an approximate assessment of rhythmic onsets; audio and input latency may affect the result. This exercise does not affect XP, topic completion or school grades.",
    "Это лишь приблизительная оценка точности ритмических вступлений; задержки звука и ввода могут повлиять на результат. Упражнение не влияет на XP, завершение темы или школьную оценку."
  ],
  "meterCaption": [
    "{meter} taktsmērs; ",
    "{meter} time signature; ",
    "Размер {meter}; "
  ],
  "rhythmNotation": [
    "ritma pieraksts: {figures}",
    "rhythm notation: {figures}",
    "ритмическая запись: {figures}"
  ]
} as const;
export type LearningPathTextKey = keyof typeof labels;
export const learningPathUIKeys = Object.keys(labels) as LearningPathTextKey[];
export function learningPathText(language:Language,key:LearningPathTextKey,params:Record<string,string|number|null>={}):string {
  const pattern=labels[key][language==="lv"?0:language==="en"?1:2];
  return pattern.replace(/\{(\w+)\}/g,(_,name)=>String(params[name]??"—"));
}
export function localizeLearningPathError(language:Language,message:string,fallback:LearningPathTextKey):string {
  if(language==="lv")return message||learningPathText(language,fallback);
  for(const key of learningPathUIKeys)if(labels[key][0]===message)return learningPathText(language,key);
  return learningPathText(language,fallback);
}
export function learningPathGradeLabel(grade:Module["grade"],language:Language="lv"):string {
  if(grade===0)return learningPathText(language,"prepGrade");
  if(grade==="Ievads")return learningPathText(language,"introGrade");
  if(grade>=9&&grade<=12)return learningPathText(language,"highGrade",{grade,year:["I","II","III","IV"][grade-9]});
  return learningPathText(language,"grade",{grade});
}
const rhythmTitles:Record<string,Pair> = {
  "sixteenth": [
    "Sixteenth-note group",
    "Группа шестнадцатых нот"
  ],
  "dotted-sixteenth": [
    "Dotted rhythm and sixteenth notes",
    "Пунктирный ритм и шестнадцатые ноты"
  ],
  "sixteenth-rest": [
    "Rhythm with a short rest",
    "Ритм с короткой паузой"
  ],
  "five-four": [
    "Five-beat bar",
    "Пятидольный такт"
  ],
  "straight": [
    "Four regular beats",
    "Четыре равномерные доли"
  ],
  "two": [
    "Two-beat bar",
    "Двухдольный такт"
  ],
  "three": [
    "Three-beat bar",
    "Трёхдольный такт"
  ],
  "four": [
    "Four-beat bar",
    "Четырёхдольный такт"
  ],
  "rest": [
    "Eighth notes and a rest",
    "Восьмые ноты и пауза"
  ],
  "dot": [
    "Dotted rhythm",
    "Пунктирный ритм"
  ],
  "opening-rest": [
    "Beginning with a rest",
    "Начало после паузы"
  ]
};
const figureLabels:Record<string,Pair> = {
  "vesela nots": [
    "whole note",
    "целая нота"
  ],
  "pusnots": [
    "half note",
    "половинная нота"
  ],
  "ceturtdaļnots": [
    "quarter note",
    "четвертная нота"
  ],
  "astotdaļnots": [
    "eighth note",
    "восьмая нота"
  ],
  "sešpadsmitdaļnots": [
    "sixteenth note",
    "шестнадцатая нота"
  ],
  "veselpauze": [
    "whole rest",
    "целая пауза"
  ],
  "puspauze": [
    "half rest",
    "половинная пауза"
  ],
  "ceturtdaļpauze": [
    "quarter rest",
    "четвертная пауза"
  ],
  "astotdaļpauze": [
    "eighth rest",
    "восьмая пауза"
  ],
  "sešpadsmitdaļpauze": [
    "sixteenth rest",
    "шестнадцатая пауза"
  ]
};
export function learningRhythmTitle(pattern:{id:string;title:string},language:Language):string {
  const labels=rhythmTitles[pattern.id];
  return language==="lv"||!labels?pattern.title:labels[language==="en"?0:1];
}
export function learningRhythmFigure(value:string,language:Language):string {
  if(language==="lv")return value;
  const dotted=value.startsWith("punktēta ");
  const base=dotted?value.slice("punktēta ".length):value;
  const labels=figureLabels[base];
  if(!labels)return value;
  if(language==="en")return (dotted?"dotted ":"")+labels[0];
  return labels[1]+(dotted?" с точкой":"");
}
