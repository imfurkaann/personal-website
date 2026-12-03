"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <ul className="flex gap-3 text-sm">
      {routing.locales.map((l) =>
        l === locale ? (
          <li key={l} aria-current="true" className="font-semibold">
            {l.toUpperCase()}
          </li>
        ) : (
          <li key={l}>
            <Link
              href={pathname}
              locale={l}
              className="text-muted hover:text-ink"
            >
              {l.toUpperCase()}
            </Link>
          </li>
        ),
      )}
    </ul>
  );
}
