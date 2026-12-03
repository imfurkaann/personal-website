"use client";

import { useLocale } from "next-intl";

// Sunucu eylemlerinin yönlendirmede doğru dili kullanması için.
export function HiddenLocale() {
  return <input type="hidden" name="locale" value={useLocale()} />;
}
