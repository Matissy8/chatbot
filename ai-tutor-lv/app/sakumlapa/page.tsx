import type { Metadata } from "next";
import { PublicHome } from "@/components/landing/PublicHome";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sākumlapa",
  alternates: { canonical: SITE_URL },
  robots: { index: false, follow: true },
};

export default function ExplicitHomePage() {
  return <PublicHome explicit />;
}
