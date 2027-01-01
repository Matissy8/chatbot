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
export function shuffledOptions(question: Question, seed: string) {
  let n = 2166136261;
  for (const c of seed + question.id + question.prompt) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
  const options = [...question.options];
  for (let i=options.length-1;i>0;i--) {
    n = (Math.imul(n,1664525)+1013904223)>>>0;
    const j = n%(i+1);
    [options[i],options[j]] = [options[j],options[i]];
  }
  return options;
}

export function shuffledQuestions(questions: Question[], seed:number) {
  const result=[...questions]; let n=seed>>>0;
  for(let i=result.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0; const j=n%(i+1);[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
