"use client";

import { useEffect, useState } from "react";
import s from "./Contact.module.css";

type Labels = { tr: string; de: string; working: string; offline: string; asleep: string };
type Props = { labels: Labels; ariaLabel: string };

const zones = [
  { key: "tr", zone: "Europe/Istanbul", code: "TR", home: true },
  { key: "de", zone: "Europe/Berlin", code: "DE", home: false },
] as const;

function parts(now: Date, zone: string) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit", hour12: false });
  const text = f.format(now);
  return { text, hour: Number(text.slice(0, 2)) };
}

function status(hour: number): "working" | "offline" | "asleep" {
  if (hour >= 9 && hour < 18) return "working";
  if (hour >= 7 && hour < 23) return "offline";
  return "asleep";
}

/** İki saat kartı. Sunucu ile istemci farklı yazmasın diye saat yalnızca bağlandıktan sonra gösterilir. */
export function Clocks({ labels, ariaLabel }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  return (
    <ul className={s.clocks} aria-label={ariaLabel}>
      {zones.map((z, i) => {
        const p = now ? parts(now, z.zone) : null;
        const st = p ? status(p.hour) : null;
        return (
          <li key={z.key} className={`${s.clock} ${z.home ? s.home : ""} ${i === 0 ? s.tiltL : s.tiltR}`}>
            <div className={s.city}>
              <span>{labels[z.key]}</span>
              <span className={s.code}>{z.code}</span>
            </div>
            <time className={s.time} suppressHydrationWarning>{p ? p.text : "--:--"}</time>
            <span className={s.status} data-state={st ?? "none"}>
              <i className={s.dot} aria-hidden="true" />
              {st ? labels[st] : "\u00a0"}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
