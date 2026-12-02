const FALLBACK_URL = "https://ai-tutor-lv-maestro-1551.vercel.app";

function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelHost) return `https://${vercelHost}`;
  return FALLBACK_URL;
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Maestro";
export const SITE_TITLE = "Maestro — Mūzikas teorijas un solfedžo AI asistents";
export const SITE_DESCRIPTION =
  "Interaktīva mūzikas teorijas, solfedžo un harmonijas mācību platforma Latvijas mūzikas skolu un vidusskolu audzēkņiem: viktorīnas, mūzikas kartītes un Maestro AI pedagogs.";
