import assert from "node:assert/strict";
import { getSupabaseEnvironment } from "../lib/supabase/config";
import { isLearningPathAccountEnabled, isLearningPathPreviewDeployment, learningPathBankVersion } from "../lib/learning-path-feature";
import { subjects, moduleKey } from "../lib/learning-path-curriculum";
import { lessons, bootLesson } from "../lib/learning-path-lessons";
import { assess, targetedQuestions, shuffledOptions, shuffledQuestions, validAnswer, correct } from "../lib/learning-path-engine";
assert.equal(subjects.length,6);
assert.equal(subjects.filter(s=>s.modules.some(m=>bootLesson(s.id,m.id))).length,6);
assert.equal(Object.keys(lessons).length,83);
const keys=new Set<string>();
let tasks=0;
for(const s of subjects) for(const m of s.modules){
  const key=moduleKey(s.id,m.id);assert(!keys.has(key));keys.add(key);
  if(!lessons[key])assert.equal(bootLesson(s.id,m.id),undefined);
  else assert(bootLesson(s.id,m.id), key+': beginning module must be usable');
}
for(const [key,lesson] of Object.entries(lessons)){
  assert(keys.has(key));assert(lesson.check.length>=5);assert.equal(lesson.practice.length,lesson.check.length);assert.equal(lesson.retry.length,lesson.check.length);
  for(const phase of ["practice","check","retry"] as const){
    const questions=lesson[phase]; const skillSet=new Set(questions.map(q=>q.skill));
    assert.equal(skillSet.size,questions.length);
    assert.deepEqual([...skillSet].sort(),lesson.check.map(q=>q.skill).sort());
    assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
    for(const q of questions){
      tasks++;assert(q.prompt&&q.feedback);assert(q.options.length>=2);
      assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>x===q.answer).length,1);
      const opts=shuffledOptions(q,"test");assert.deepEqual([...opts].sort(),[...q.options].sort());
      if(q.audio){assert(q.audio.length>1);for(const n of q.audio)assert(n.midi>=0&&n.midi<=127&&n.at>=0&&n.duration>=.05);}
    }
  }
  const exact=Object.fromEntries(lesson.check.map(q=>[q.id,q.answer]));
  assert.equal(assess(lesson.check,{}).complete,false);
  assert.equal(assess(lesson.check,exact).score,lesson.check.length);
  for(const seed of [0,1,7,99999])assert.deepEqual(shuffledQuestions(lesson.check,seed).map(q=>q.id).sort(),lesson.check.map(q=>q.id).sort());
  const missing=lesson.check[1];const wrong=missing.options.find(x=>x!==missing.answer)!;
  const result=assess(lesson.check,{...exact,[missing.id]:wrong});
  assert.equal(result.score,lesson.check.length-1);assert.deepEqual(result.missed,[missing]);
  const review=targetedQuestions(lesson,result.missed,"practice");const retry=targetedQuestions(lesson,result.missed,"retry");
  assert.equal(review.length,1);assert.equal(retry.length,1);assert.equal(retry[0].skill,missing.skill);
  assert.notEqual(retry[0].id,missing.id);
  assert.equal(assess(retry,{[retry[0].id]:retry[0].answer}).score,1);
  assert.equal(assess(retry,{}).complete,false);
}
const numeric=Object.values(lessons).flatMap(l=>l.check).find(q=>q.inputKind==="number")!;assert(numeric);assert(validAnswer(numeric,"123"));assert(!correct(numeric,"123"));assert(!validAnswer(numeric,"one"));assert(correct(numeric,numeric.answer.replace(",",".")));assert(!validAnswer(numeric,"1e2"));
assert.equal(bootLesson("harmony","unknown"),undefined);
const oldEnv=process.env.NEXT_PUBLIC_VERCEL_ENV,oldRef=process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF,oldAccount=process.env.NEXT_PUBLIC_LEARNING_PATH_V2_ACCOUNT_ENABLED;
process.env.NEXT_PUBLIC_VERCEL_ENV="production";process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF="dot/learning-path-v2";assert(!isLearningPathPreviewDeployment());
process.env.NEXT_PUBLIC_VERCEL_ENV="preview";assert(isLearningPathPreviewDeployment());process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF="main";assert(!isLearningPathPreviewDeployment());
delete process.env.NEXT_PUBLIC_LEARNING_PATH_V2_ACCOUNT_ENABLED;assert(!isLearningPathAccountEnabled());process.env.NEXT_PUBLIC_LEARNING_PATH_V2_ACCOUNT_ENABLED="true";assert(isLearningPathAccountEnabled());
const urls=["NEXT_PUBLIC_SUPABASE_URL","NEXT_PUBLIC_SUPABASE_ANON_KEY","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY","NEXT_PUBLIC_LEARNING_PATH_TEST_SUPABASE_URL"] as const;const previous=urls.map(k=>[k,process.env[k]] as const);
process.env.NEXT_PUBLIC_VERCEL_ENV="preview";process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF="dot/learning-path-v2";for(const k of urls)delete process.env[k];assert.equal(getSupabaseEnvironment(),null);
process.env.NEXT_PUBLIC_SUPABASE_URL="https://example-test.supabase.co";process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY="test-only-placeholder";assert.equal(getSupabaseEnvironment(),null);
process.env.NEXT_PUBLIC_LEARNING_PATH_TEST_SUPABASE_URL="https://example-test.supabase.co";assert.equal(getSupabaseEnvironment()?.url,"https://example-test.supabase.co");process.env.NEXT_PUBLIC_SUPABASE_URL="https://other.example.test";assert.equal(getSupabaseEnvironment(),null);
for(const [key,value] of previous){if(value===undefined)delete process.env[key];else process.env[key]=value;}
for(const [key,value] of [["NEXT_PUBLIC_VERCEL_ENV",oldEnv],["NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF",oldRef],["NEXT_PUBLIC_LEARNING_PATH_V2_ACCOUNT_ENABLED",oldAccount]] as const){if(value===undefined)delete process.env[key];else process.env[key]=value;}
for(const key of ["history:instruments","instrumentation:families-score"]){
  assert.equal(learningPathBankVersion(key),2);
  for(const phase of ["practice","check","retry"] as const){
    const bowed=lessons[key][phase].find(q=>q.skill==="strings")!;
    assert.equal(bowed.answer,"Stīgu lociņinstruments");
    assert(bowed.options.includes("Stīgu strinkšķināminstruments"));
  }
}
for(const phase of ["practice","check","retry"] as const)assert.equal(lessons["instrumentation:families-score"][phase].find(q=>q.skill==="plucked")?.answer,"Stīgu strinkšķināminstruments");
assert.equal(learningPathBankVersion("theory:notes"),1);
console.log("Passed: 6 subjects, 83 playable lessons, "+tasks+" questions; incomplete submissions, wrong answers, targeted retries and deferred modules.");
