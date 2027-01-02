import type { Metadata } from "next";
import { cookies } from "next/headers";
import { MaestroHelp } from "@/components/landing/MaestroHelp";
import { SITE_URL } from "@/lib/site";
import { INTERFACE_LANGUAGE_COOKIE, interfaceMetadata, readInterfaceLanguage } from "@/lib/interface-language";

export async function generateMetadata(): Promise<Metadata> {
  const language = readInterfaceLanguage((await cookies()).get(INTERFACE_LANGUAGE_COOKIE)?.value);
  return {
    title: interfaceMetadata[language].help,
    description: { lv: "Uzzini, kā sākt mācīties, trenēt dzirdi un pārbaudīt sevi Maestro.", en: "Learn how to study, train your ear and test your knowledge in Maestro.", ru: "Узнай, как учиться, тренировать слух и проверять свои знания в Maestro." }[language],
    alternates: { canonical: `${SITE_URL}/help` },
  };
}

export default function HelpPage() {
  return <MaestroHelp />;
}
