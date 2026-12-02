import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only pages reachable without signing in; every other route redirects to /login.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/login`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/register`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
