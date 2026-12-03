import type { Locale } from "@/lib/i18n/routing";

export type Localized = Record<Locale, string>;

// TODO: Kişisel bilgileri doldur. Ad, unvan, özet ve bağlantılar kullanıcıdan gelecek.
export const profile = {
  name: "TODO",
  title: { tr: "TODO", en: "TODO" } satisfies Localized,
  summary: { tr: "TODO", en: "TODO" } satisfies Localized,
  links: {
    github: "TODO",
    linkedin: "TODO",
    email: "TODO",
  },
  // TODO: Yetenek listesini doldur.
  skills: [] as string[],
  // TODO: Gerçek site adresi (Vercel'e bağlandığında) ile değiştir.
  siteUrl: "http://localhost:3000",
};
