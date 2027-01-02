import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/providers/app-provider";
import { cookies } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GUEST_COOKIE_NAME, isGuestModeEnabled } from "@/lib/guest-mode";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { INTERFACE_LANGUAGE_COOKIE, interfaceMetadata, readInterfaceLanguage } from "@/lib/interface-language";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const copy = interfaceMetadata[readInterfaceLanguage((await cookies()).get(INTERFACE_LANGUAGE_COOKIE)?.value)];
  return {
  metadataBase: new URL(SITE_URL),
  title: {
    default: copy.title,
    template: `%s | ${SITE_NAME}`,
  },
  description: copy.description,
  keywords: [
    "solfedžo",
    "mūzikas teorija",
    "harmonija",
    "Latvijas mūzikas skola",
    "mūzikas kartītes",
    "zibens viktorīna",
    "Maestro",
    "intervāli",
    "akordi",
  ],
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  openGraph: {
    type: "website",
    locale: copy.locale,
    url: SITE_URL,
    siteName: SITE_NAME,
    title: copy.title,
    description: copy.description,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.title,
    description: copy.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  };
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalApplication",
  name: SITE_NAME,
  url: SITE_URL,
  applicationCategory: "EducationalApplication",
  operatingSystem: "All",
  description: SITE_DESCRIPTION,
  inLanguage: "lv",
  educationalUse: "Instruction",
  audience: { "@type": "EducationalAudience", educationalRole: "student" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const initialLanguage = readInterfaceLanguage(cookieStore.get(INTERFACE_LANGUAGE_COOKIE)?.value);
  const initialGuestMode = isGuestModeEnabled() && cookieStore.get(GUEST_COOKIE_NAME)?.value === "1";

  return (
    <html
      lang={initialLanguage}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-full bg-background text-foreground">
        <AppProvider key={initialGuestMode ? "guest" : "authenticated"} initialGuestMode={initialGuestMode} initialLanguage={initialLanguage}>{children}</AppProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
