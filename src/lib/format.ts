import type { Locale } from "@/lib/i18n/routing";

// "2026-01-15" gibi yalnızca tarih içeren değeri seçili dilde uzun biçimde yazar.
export function formatDate(value: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(value),
  );
}
