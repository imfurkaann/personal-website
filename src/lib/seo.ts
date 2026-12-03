import type { Metadata } from "next";
import { routing, type Locale } from "./i18n/routing";

type Args = {
  locale: Locale;
  path: string;
  title: string;
  description: string;
};

export function buildMetadata({
  locale,
  path,
  title,
  description,
}: Args): Metadata {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `/${l}${path}`]),
  );

  return {
    title,
    description,
    alternates: { canonical: `/${locale}${path}`, languages },
    openGraph: {
      title,
      description,
      url: `/${locale}${path}`,
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}
