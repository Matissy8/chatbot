import { isLearningPathPreviewDeployment } from "../learning-path-feature";

const DEFAULT_SUPABASE_URL = "https://ulayllwlyyirsueqpmxn.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_c6AI4981dx3JrQAitVtwIQ_A_JX5012";

export function getSupabaseEnvironment() {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const configuredKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  // This new preview must never fall back to the live Supabase project.
  // Guest mode remains functional even without an authenticated test backend.
  if (isLearningPathPreviewDeployment()) {
    const allowedTestUrl = process.env.NEXT_PUBLIC_LEARNING_PATH_TEST_SUPABASE_URL?.trim();
    if (!configuredUrl || !configuredKey || !allowedTestUrl
      || configuredUrl !== allowedTestUrl || configuredUrl.replace(/\/$/, "") === DEFAULT_SUPABASE_URL) return null;
  }
  const url = configuredUrl || DEFAULT_SUPABASE_URL;
  const publishableKey = configuredKey || DEFAULT_SUPABASE_PUBLISHABLE_KEY;
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "https:" || !parsedUrl.hostname) return null;
    if (isLearningPathPreviewDeployment() && parsedUrl.hostname === new URL(DEFAULT_SUPABASE_URL).hostname) return null;
  } catch {
    return null;
  }
  return { url, anonKey: publishableKey };
}

export function isSupabaseConfigured() {
  return getSupabaseEnvironment() !== null;
}
