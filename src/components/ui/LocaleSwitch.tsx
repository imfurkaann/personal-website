"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/routing";

type Props = { target: Locale; label: string; text: string; className?: string };

export function LocaleSwitch({ target, label, text, className = "" }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-label={label}
      disabled={pending}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
      }}
      className={className}
    >
      {text}
    </button>
  );
}
