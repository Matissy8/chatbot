import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only public entry pages are included.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/help`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/login`, lastModified, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/register`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
