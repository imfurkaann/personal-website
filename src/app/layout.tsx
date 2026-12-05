import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, Inter, JetBrains_Mono, Caveat } from "next/font/google";
import { getLocale, getTranslations } from "next-intl/server";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], variable: "--f-display", display: "swap" });
const sans = Inter({ subsets: ["latin", "latin-ext"], variable: "--f-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--f-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin", "latin-ext"], variable: "--f-hand", display: "swap" });

// Adres her dilde `/` olduğundan dil çerezle seçilir: canonical `/`, hreflang için tr/en/x-default aynı adrese işaret eder.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  const locale = await getLocale();
  return {
    metadataBase: new URL(profile.siteUrl),
    title: t("title"),
    description: t("description"),
    alternates: { canonical: "/", languages: { tr: "/", en: "/", "x-default": "/" } },
    openGraph: {
      type: "website",
      url: "/",
      siteName: t("siteName"),
      title: t("title"),
      description: t("description"),
      locale: locale === "en" ? "en_US" : "tr_TR",
      alternateLocale: locale === "en" ? ["tr_TR"] : ["en_US"],
    },
    twitter: { card: "summary_large_image", title: t("title"), description: t("description") },
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${profile.siteUrl}/#website`, url: profile.siteUrl, name: t("siteName"), inLanguage: locale },
      {
        "@type": "Person",
        "@id": `${profile.siteUrl}/#person`,
        name: `${profile.firstName} ${profile.lastName}`,
        url: profile.siteUrl,
        jobTitle: t("jobTitle"),
        worksFor: { "@type": "Organization", name: "CloudSpark" },
        sameAs: [profile.github],
      },
    ],
  };
  return (
    <html lang={locale} className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`}>
      <body className="min-h-svh">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u003c") }} />
        {children}
      </body>
    </html>
  );
}
