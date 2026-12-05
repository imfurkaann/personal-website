"use client";

import { useEffect, useState } from "react";

type Props = { locale: string; label: string };

/** Sunucu ile istemci çıktısı farklı olmasın diye saat yalnızca bağlandıktan sonra yazılır. */
export function LocalClock({ locale, label }: Props) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const time = now
    ? new Intl.DateTimeFormat(locale, { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(now)
    : "--:--:--";

  return (
    <p className="font-mono text-xs uppercase tracking-[0.12em]">
      {label} <time suppressHydrationWarning>{time}</time>
    </p>
  );
}
