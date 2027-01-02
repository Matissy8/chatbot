import { courseForGrade, normalizeGradeLevel } from "../grade-levels";
import type { SupportedLanguage } from "./detect-language";

type ResourceType = "lesson-plan" | "worksheet" | "quiz";

export function teacherGradeLabel(grade: string, language: SupportedLanguage): string {
  const clean = grade.trim();
  const recognized = normalizeGradeLevel(clean);
  if (recognized !== null) {
    const course = courseForGrade(recognized);
    if (language === "en") return `Grade ${recognized}${course ? ` (music secondary school, course ${course})` : ""}`;
    if (language === "ru") return `${recognized}-й класс${course ? ` (средняя музыкальная школа, курс ${course})` : ""}`;
    return `${recognized}. klase${course ? ` (mūzikas vidusskolas ${course} kurss)` : ""}`;
  }
  if (clean === "Vidusskola") return { lv: clean, en: "Secondary school", ru: "Средняя школа" }[language];
  if (clean === "Pieaugušie") return { lv: clean, en: "Adults", ru: "Взрослые" }[language];
  return clean || { lv: "vispārīgs līmenis", en: "General level", ru: "Общий уровень" }[language];
}

/* Text-only, offline resource templates. The user's own topic title is inserted verbatim. */
export function localizedTeacherFallback(type: ResourceType, topic: string, grade: string, language: SupportedLanguage): string {
  if (language === "lv") return buildLatvianFallback(type, topic, grade);
  if (language === "en") {
    if (type === "lesson-plan") return `# Lesson plan: ${topic}

**Target group:** ${grade}
**Duration:** 45 minutes

## Learning objectives
- Students explain the key concepts of “${topic}” in their own words.
- Students apply what they have learned to a new example and justify the steps of their solution.

## Lesson sequence
1. **Introduction (5 min):** Ask a short question to activate prior knowledge.
2. **Explanation (10 min):** The teacher demonstrates an example and explains the reasoning.
3. **Guided practice (10 min):** Solve a task together and check understanding.
4. **Independent work (15 min):** Students complete three progressively more challenging tasks on “${topic}”.
5. **Conclusion (5 min):** Exit ticket: one thing learned and one remaining question.

## Differentiation
- Support: provide a concept card and a partially completed example.
- Extension: invite students to create an example and compare two methods.

## Formative assessment
Observe whether students can justify each step. Give specific feedback that helps them decide what to do next.`;
    if (type === "worksheet") return `# Worksheet: ${topic}

**Name:** ____________________  **Date:** __________
**Grade:** ${grade}

## Remember
Before beginning, write down one important rule or idea about “${topic}”.

## Tasks
1. **Core task.** Explain the main concept of “${topic}” in your own words.
2. **Example.** Solve a simple problem about “${topic}” and show each step.
3. **Application.** Apply what you have learned in a new situation and justify your chosen method.
4. **Challenge.** Create your own problem about “${topic}” and write the solution.

## Self-assessment
- [ ] I can explain the main idea.
- [ ] I can complete the core task independently.
- [ ] I know what I still want to find out.

## For the teacher: answer key
Answers will vary. Assess whether students identify the relevant concept, justify their steps and check their results.`;
    return `# Assessment: ${topic}

**Grade:** ${grade}  **Time:** 20 minutes  **Points:** 10

Answer the questions and show how you reached each solution.

1. (2 points) Define the main concept related to “${topic}”.
2. (2 points) Give one example and explain how it relates to the topic.
3. (3 points) Solve a typical problem about “${topic}”, showing the intermediate steps.
4. (3 points) Compare two methods or examples and justify your conclusion.

## For the teacher: assessment criteria and answer key
- Question 1: 2 points for an accurate definition.
- Question 2: 1 point for an example and 1 point for the explanation.
- Question 3: 1 point for choosing a method, 1 for correct steps and 1 for the answer.
- Question 4: up to 3 points for a comparison and a justified conclusion.

Review and adapt the tasks to your curriculum before using this template.`;
  }
  if (type === "lesson-plan") return `# План урока: ${topic}

**Целевая группа:** ${grade}
**Продолжительность:** 45 минут

## Учебные цели
- Учащиеся своими словами объясняют основные понятия темы «${topic}».
- Учащиеся применяют полученные знания в новом примере и обосновывают каждый шаг решения.

## Ход урока
1. **Введение (5 мин):** короткий вопрос для актуализации прежних знаний.
2. **Объяснение нового материала (10 мин):** преподаватель разбирает пример и поясняет ход рассуждений.
3. **Совместная практика (10 мин):** класс решает задачу вместе с преподавателем, который проверяет понимание.
4. **Самостоятельная работа (15 мин):** учащиеся выполняют три задания возрастающей сложности по теме «${topic}».
5. **Подведение итогов (5 мин):** каждый записывает один усвоенный факт и один оставшийся вопрос.

## Дифференциация
- Поддержка: предложить карточку с понятиями и частично выполненный пример.
- Углубление: предложить придумать пример и сравнить два способа решения.

## Формирующее оценивание
Проверяйте, может ли учащийся обосновать каждый шаг. Давайте конкретную обратную связь, которая поможет выбрать следующий шаг.`;
  if (type === "worksheet") return `# Рабочий лист: ${topic}

**Имя:** ____________________  **Дата:** __________
**Класс:** ${grade}

## Вспомни
Перед выполнением заданий запиши одно важное правило или идею по теме «${topic}».

## Задания
1. **Основное задание.** Объясни своими словами главное понятие темы «${topic}».
2. **Пример.** Реши простую задачу по теме «${topic}» и запиши все шаги.
3. **Применение.** Используй полученные знания в новой ситуации и обоснуй выбранный метод.
4. **Задание повышенной сложности.** Придумай собственную задачу по теме «${topic}» и запиши решение.

## Самооценка
- [ ] Умею объяснить главную идею.
- [ ] Могу самостоятельно выполнить основное задание.
- [ ] Знаю, что ещё хочу выяснить.

## Для преподавателя: ключ к ответам
Ответы могут отличаться. Оценивайте, называет ли учащийся нужное понятие, обосновывает ли шаги и проверяет ли результат.`;
  return `# Проверочная работа: ${topic}

**Класс:** ${grade}  **Время:** 20 минут  **Баллы:** 10

Ответь на вопросы и покажи ход решения.

1. (2 балла) Дай определение главного понятия по теме «${topic}».
2. (2 балла) Приведи один пример и объясни его связь с темой.
3. (3 балла) Реши типовую задачу по теме «${topic}», показав промежуточные шаги.
4. (3 балла) Сравни два метода или примера и обоснуй свой вывод.

## Для преподавателя: критерии оценивания и ключ к ответам
- Вопрос 1: 2 балла за точное определение.
- Вопрос 2: 1 балл за пример и 1 балл за объяснение.
- Вопрос 3: 1 балл за выбор метода, 1 за верные шаги и 1 за ответ.
- Вопрос 4: до 3 баллов за сравнение и обоснованный вывод.

Перед использованием проверьте задания и адаптируйте их к своей учебной программе.`;
}


function buildLatvianFallback(type: ResourceType, topic: string, grade: string) {
  if (type === "lesson-plan") {
    return `# Stundas plāns: ${topic}\n\n**Mērķauditorija:** ${grade}\n**Ilgums:** 45 minūtes\n\n## Mācību mērķi\n- Skolēns saviem vārdiem izskaidro tēmas “${topic}” pamatjēdzienus.\n- Skolēns lieto apgūto jaunā piemērā un pamato risinājuma soļus.\n\n## Stundas gaita\n1. **Ierosināšana (5 min):** īss sākuma jautājums par iepriekšējām zināšanām.\n2. **Jaunā satura skaidrojums (10 min):** skolotājs modelē vienu piemēru, uzsverot domāšanas gaitu.\n3. **Vadītā prakse (10 min):** klase kopīgi risina uzdevumu, skolotājs uzdod pārbaudes jautājumus.\n4. **Patstāvīgais darbs (15 min):** skolēni veic trīs pakāpeniski grūtākus uzdevumus par “${topic}”.\n5. **Noslēgums (5 min):** katrs skolēns pieraksta vienu apgūto faktu un vienu jautājumu.\n\n## Diferencēšana\n- Atbalsts: piedāvā jēdzienu kartīti un daļēji aizpildītu piemēru.\n- Padziļinājums: aicini izveidot savu piemēru un salīdzināt divas metodes.\n\n## Formatīvā vērtēšana\nVēro, vai skolēns spēj pamatot katru risinājuma soli; sniedz konkrētu, uz nākamo soli vērstu atgriezenisko saiti.`;
  }

  if (type === "worksheet") {
    return `# Darba lapa: ${topic}\n\n**Vārds:** ____________________  **Datums:** __________\n**Klase:** ${grade}\n\n## Atceries\nPirms uzdevumu risināšanas pieraksti vienu svarīgu noteikumu vai ideju par tēmu “${topic}”.\n\n## Uzdevumi\n1. **Pamatuzdevums.** Paskaidro tēmas “${topic}” galveno jēdzienu saviem vārdiem.\n2. **Piemērs.** Atrisini vienkāršu piemēru par “${topic}” un pieraksti visus soļus.\n3. **Pielietojums.** Izmanto apgūto jaunā situācijā un pamato izvēlēto metodi.\n4. **Izaicinājums.** Izveido savu uzdevumu par “${topic}” un uzraksti risinājumu.\n\n## Pašnovērtējums\n- [ ] Varu izskaidrot galveno ideju.\n- [ ] Varu patstāvīgi atrisināt pamatuzdevumu.\n- [ ] Zinu, ko vēl vēlos noskaidrot.\n\n## Skolotājam: atbilžu atslēga\nAtbildes ir individuālas. Vērtē, vai skolēns nosauc atbilstošo jēdzienu, parāda pamatotus soļus un pārbauda rezultātu.`;
  }

  return `# Pārbaudes darbs: ${topic}\n\n**Klase:** ${grade}  **Laiks:** 20 minūtes  **Punkti:** 10\n\nAtbildi uz jautājumiem un parādi risinājuma gaitu.\n\n1. (2 p.) Definē galveno jēdzienu, kas saistīts ar tēmu “${topic}”.\n2. (2 p.) Nosauc vienu piemēru un paskaidro, kā tas saistīts ar tēmu.\n3. (3 p.) Atrisini tipisku uzdevumu par “${topic}”, parādot starpsoļus.\n4. (3 p.) Salīdzini divas metodes vai piemērus un pamato savu secinājumu.\n\n## Skolotājam: vērtēšanas kritēriji un atbilžu atslēga\n- 1. jautājums: 2 p. par precīzu definīciju.\n- 2. jautājums: 1 p. par piemēru, 1 p. par pamatojumu.\n- 3. jautājums: 1 p. par metodes izvēli, 1 p. par pareiziem soļiem, 1 p. par atbildi.\n- 4. jautājums: līdz 3 p. par salīdzinājumu un pamatotu secinājumu.\n\nPirms izmantošanas pārskati un pielāgo uzdevumu savai mācību programmai.`;
}
