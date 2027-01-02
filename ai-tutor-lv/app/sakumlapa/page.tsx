import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PublicHome } from "@/components/landing/PublicHome";
import { SITE_URL } from "@/lib/site";
import { INTERFACE_LANGUAGE_COOKIE, interfaceMetadata, readInterfaceLanguage } from "@/lib/interface-language";

export async function generateMetadata(): Promise<Metadata> {
  const language = readInterfaceLanguage((await cookies()).get(INTERFACE_LANGUAGE_COOKIE)?.value);
  return {
    title: interfaceMetadata[language].home,
    alternates: { canonical: SITE_URL },
    robots: { index: false, follow: true },
  };
}

export default function ExplicitHomePage() {
  return <PublicHome explicit />;
}
