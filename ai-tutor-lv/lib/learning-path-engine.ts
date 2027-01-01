import type { Lesson, Question } from "./learning-path-lessons";

export const validAnswer=(question:Question,answer:string|undefined):boolean=>typeof answer==="string"&&(question.inputKind==="number"?/^-?[0-9]{1,6}(?:[.,][0-9]{1,6})?$/.test(answer.trim()):question.options.includes(answer));
export const correct = (question: Question, answer: string | undefined) => validAnswer(question,answer) && (question.inputKind==="number" ? Number(answer!.trim().replace(",","."))===Number(question.answer.replace(",",".")) : question.answer === answer);
export function assess(questions: Question[], answers: Record<string,string>) {
  const missing = questions.filter(q => !Object.prototype.hasOwnProperty.call(answers,q.id) || !validAnswer(q,answers[q.id]));
  if (missing.length || Object.keys(answers).length !== questions.length) return { complete: false, score: 0, missed: [], total: questions.length };
  const missed = questions.filter(q => !correct(q, answers[q.id]));
  return { complete: true, score: questions.length - missed.length, missed, total: questions.length };
}
export function targetedQuestions(lesson: Lesson, missed: Question[], mode: "practice" | "retry") {
  const skills = new Set(missed.map(q => q.skill));
  return lesson[mode].filter(q => skills.has(q.skill));
}
// Seeded Fisher–Yates with mixed 32-bit outputs; canonical options remain stable after reload.
function mix<T>(xs:readonly T[],seed:number):T[]{
  const result=[...xs];let state=seed>>>0;
  for(let i=result.length-1;i>0;i--){
    state=(state+0x6d2b79f5)>>>0;let t=state;
    t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
    const j=Math.floor(((t^(t>>>14))>>>0)/4294967296*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function shuffledOptions(question: Question, seed: string) {
  let n = 2166136261;
  for (const c of seed + question.id + question.prompt) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
  return mix([...question.options].sort(),n);
}
export function shuffledQuestions(questions: Question[], seed:number) {
  return mix(questions,seed);
}
