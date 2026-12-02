import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/login", "/register"],
      disallow: ["/api/", "/onboarding", "/reset-password"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
