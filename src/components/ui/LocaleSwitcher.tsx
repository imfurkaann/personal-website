"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { setLocale } from "@/lib/i18n/actions";
import { locales, type Locale } from "@/lib/i18n/routing";

// Dil çerezde tutulur; adres değişmez, sayfa yeni dille yeniden çizilir.
export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("locale");

  async function choose(next: Locale) {
    await setLocale(next);
    router.refresh();
  }

  return (
    <ul aria-label={t("label")} className="flex rounded-full border border-line p-0.5 text-xs font-medium">
      {locales.map((l) => (
        <li key={l}>
          {l === locale ? (
            <span
              aria-current="true"
              className="inline-flex size-7 items-center justify-center rounded-full bg-accent-soft text-accent-strong"
            >
              {l.toUpperCase()}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => choose(l)}
              lang={l}
              aria-label={t(l)}
              className="inline-flex size-7 items-center justify-center rounded-full text-muted hover:text-accent-strong"
            >
              {l.toUpperCase()}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
