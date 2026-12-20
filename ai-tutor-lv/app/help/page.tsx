import type { Metadata } from "next";
import { MaestroHelp } from "@/components/landing/MaestroHelp";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Maestro pamācība",
  description: "Uzzini, kā sākt mācīties, trenēt dzirdi un pārbaudīt sevi Maestro.",
  alternates: { canonical: `${SITE_URL}/help` },
};

export default function HelpPage() {
  return <MaestroHelp />;
}
