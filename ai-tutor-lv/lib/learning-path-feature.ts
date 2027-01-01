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
export const learningPathBankVersion=(key:string)=>key==="instrumentation:families-score"||key==="history:instruments"?2:1;
