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
  "form:small": 2,
  "harmony:cadence": 2,
  "harmony:chromatic": 2,
  "harmony:modulation": 2,
  "harmony:period-analysis": 2,
  "harmony:satb": 2,
  "harmony:secondary-dominants": 3,
  "harmony:triad-connections": 3,
  "history:baroque": 2,
  "history:classical": 2,
  "history:early": 2,
  "history:folk": 2,
  "history:high-modern": 3,
  "history:high-old": 2,
  "history:instruments": 3,
  "history:listening": 2,
  "instrumentation:arrangement": 2,
  "instrumentation:families-score": 3,
  "instrumentation:transposition": 2,
  "solfedzo:compound-meter": 2,
  "solfedzo:final": 2,
  "solfedzo:high-rhythm": 2,
  "solfedzo:high-sevenths": 2,
  "solfedzo:high-summary": 2,
  "solfedzo:rhythm-notes": 2,
  "solfedzo:seventh": 2,
  "solfedzo:triads-inversions": 2,
  "theory:advanced-summary": 2,
  "theory:duration": 2,
  "theory:extended-harmony": 2,
  "theory:final": 2,
  "theory:functions": 2,
  "theory:leading-seventh": 3,
  "theory:meter": 2,
  "theory:minor": 2,
  "theory:modes": 2,
  "theory:notes": 2,
  "theory:rhythm-complex": 2,
  "theory:triad": 2
};
export const learningPathBankVersion=(key:string)=>bankVersions[key]??1;
