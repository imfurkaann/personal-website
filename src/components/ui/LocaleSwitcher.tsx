"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("locale");

  return (
    <ul aria-label={t("label")} className="flex rounded-full border border-line p-1 text-sm font-medium">
      {routing.locales.map((l) => (
        <li key={l}>
          {l === locale ? (
            <span
              aria-current="true"
              className="inline-flex size-9 items-center justify-center rounded-full bg-ink text-paper"
            >
              {l.toUpperCase()}
            </span>
          ) : (
            <Link
              href={pathname}
              locale={l}
              hrefLang={l}
              lang={l}
              aria-label={t(l)}
              className="inline-flex size-9 items-center justify-center rounded-full text-muted hover:text-accent"
            >
              {l.toUpperCase()}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
