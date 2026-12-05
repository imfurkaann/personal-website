"use client";

import { useRef } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { useScrollProgress } from "@/lib/useScrollProgress";
import s from "./Timeline.module.css";

export type TimelineItem = { role: string; org: string; date: string; points: string[] };

/** Dikey zaman çizelgesi: çizgi kaydırmayla dolar, kayıtlar sırayla belirir. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref);
  return (
    <div ref={ref} className={s.wrap}>
      <span className={s.rail} aria-hidden="true">
        <span className={s.fill} />
      </span>
      <ol className={s.list}>
      {items.map((it, i) => (
        <Reveal as="li" key={it.org} className={s.item} delay={i === 0 ? 0 : 80}>
          <span className={s.dot} aria-hidden="true" />
          <div className="rounded-card bg-tile p-6 sm:p-8">
            <p className="label">{it.date}</p>
            <h3 className="mt-3 font-display text-2xl">{it.role}</h3>
            <p className="mt-1 text-muted">{it.org}</p>
            <ul className="mt-4 space-y-2 text-ink">
              {it.points.map((p) => (
                <li key={p} className={s.point}>{p}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      ))}
      </ol>
    </div>
  );
}
