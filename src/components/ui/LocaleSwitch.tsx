"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/routing";

type Props = { target: Locale; label: string; text: string };

export function LocaleSwitch({ target, label, text }: Props) {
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
      className="h-9 min-w-11 rounded-pill px-3 text-sm font-medium text-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-60"
    >
      {text}
    </button>
  );
}
