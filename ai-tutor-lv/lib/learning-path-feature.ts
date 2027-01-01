// Explicit, harmless preview branch gate; production keeps the old experience until account mode is deliberately enabled.
export function isLearningPathPreviewDeployment(){
  return process.env.NEXT_PUBLIC_VERCEL_ENV==="preview"&&process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF==="dot/learning-path-v2";
}
export function isLearningPathPreviewEnabled(){
  return process.env.NODE_ENV==="development"||process.env.NEXT_PUBLIC_LEARNING_PATH_V2_PREVIEW==="true"||isLearningPathPreviewDeployment();
}
export function isLearningPathAccountEnabled(){
  return process.env.NEXT_PUBLIC_LEARNING_PATH_V2_ACCOUNT_ENABLED==="true";
}

// Version changed question banks without affecting other saved attempts.
const bankVersions:Record<string,number>={
  "form:analysis-summary": 2,
  "form:period": 2,
  "form:rondo-variations": 2,
  "form:small": 3,
  "form:sonata": 2,
  "harmony:cadence": 3,
  "harmony:chromatic": 3,
  "harmony:modulation": 2,
  "harmony:period-analysis": 3,
  "harmony:satb": 2,
  "harmony:secondary-dominants": 3,
  "harmony:sevenths": 2,
  "harmony:triad-connections": 4,
  "history:baroque": 3,
  "history:classical": 3,
  "history:early": 3,
  "history:elements": 2,
  "history:folk": 2,
  "history:high-classical": 2,
  "history:high-latvia": 2,
  "history:high-modern": 4,
  "history:high-old": 3,
  "history:high-romantic": 2,
  "history:instruments": 3,
  "history:latvia": 2,
  "history:listening": 3,
  "history:modern": 2,
  "history:opera": 2,
  "history:romantic": 2,
  "instrumentation:arrangement": 3,
  "instrumentation:families-score": 3,
  "instrumentation:transposition": 3,
  "solfedzo:compound-meter": 2,
  "solfedzo:final": 3,
  "solfedzo:high-degrees": 2,
  "solfedzo:high-functions": 2,
  "solfedzo:high-rhythm": 2,
  "solfedzo:high-sequences": 2,
  "solfedzo:high-sevenths": 2,
  "solfedzo:high-summary": 3,
  "solfedzo:rhythm-advanced": 2,
  "solfedzo:rhythm-notes": 2,
  "solfedzo:seventh": 2,
  "solfedzo:triads-inversions": 3,
  "theory:advanced-summary": 3,
  "theory:duration": 2,
  "theory:extended-harmony": 3,
  "theory:final": 2,
  "theory:functions": 2,
  "theory:leading-seventh": 3,
  "theory:meter": 2,
  "theory:minor": 2,
  "theory:modes": 3,
  "theory:notes": 2,
  "theory:rhythm-complex": 2,
  "theory:triad": 2
};
export const learningPathBankVersion=(key:string)=>Object.hasOwn(bankVersions,key)?bankVersions[key]:1;
