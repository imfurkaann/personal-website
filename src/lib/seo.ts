import type { Metadata } from "next";

type Args = {
  path: string;
  title: string;
  description: string;
};

// Dil URL'de olmadığı için hreflang yoktur; her sayfanın tek adresi vardır.
export function buildMetadata({ path, title, description }: Args): Metadata {
  const url = path || "/";
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}
