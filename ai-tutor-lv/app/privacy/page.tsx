import type { Metadata } from "next";
import { cookies } from "next/headers";
import { INTERFACE_LANGUAGE_COOKIE, interfaceMetadata, readInterfaceLanguage } from "@/lib/interface-language";
import { PrivacyPolicy } from "@/components/settings/PrivacyPolicy";

export async function generateMetadata(): Promise<Metadata> {
  const language = readInterfaceLanguage((await cookies()).get(INTERFACE_LANGUAGE_COOKIE)?.value);
  return {
    title: interfaceMetadata[language].privacy,
    description: { lv: "Informācija par personas datu apstrādi, nepilngadīgo aizsardzību, sīkdatnēm un mākslīgā intelekta caurspīdīgumu.", en: "Information about personal data processing, protection of minors, cookies and AI transparency.", ru: "Информация об обработке персональных данных, защите несовершеннолетних, файлах cookie и прозрачности ИИ." }[language],
  };
}

export default function PrivacyPolicyPage() { return <PrivacyPolicy />; }
