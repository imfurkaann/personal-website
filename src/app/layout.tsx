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

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    metadataBase: new URL(profile.siteUrl),
    title: t("title"),
    description: t("description"),
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
