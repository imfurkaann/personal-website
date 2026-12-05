"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TimelineItem } from "./Timeline";
import s from "./Road.module.css";

type Props = { items: TimelineItem[]; popupLabel: string };

/** Sabitlenen yatay yol: kaydırdıkça nokta nokta ilerler, her durakta bilgi kartı açılır, sonda yeşil tik belirir. */
export function Road({ items, popupLabel }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const n = items.length;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      const q = Math.min(1, Math.max(0, (p - 0.06) / 0.84));
      el.style.setProperty("--q", q.toFixed(4));
      el.dataset.reached = String(
        items.reduce((c, _, i) => (q >= i / (n - 1) - 0.001 && p > 0.02 ? i + 1 : c), 0),
      );
      el.dataset.done = String(q >= 0.999);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items, n]);

  return (
    <div ref={track} className={s.track} data-reached="0" data-done="false">
      <div className={s.stage}>
        <div className={s.road} aria-hidden="true">
          <span className={s.bed} />
          <span className={s.fill} />
          <span className={s.car} />
        </div>
        <ol className={s.stops}>
          {items.map((it, i) => (
            <li
              key={it.org}
              className={s.stop}
              data-i={i + 1}
              data-last={i === n - 1}
              style={{ "--x": `${17 + (i * 66) / (n - 1)}%` } as CSSProperties}
            >
              <div className={s.pop}>
                <p className={s.popLabel}>{popupLabel}</p>
                <ul>
                  {it.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <span className={s.node}>
                <svg viewBox="0 0 24 24" className={s.check} aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              <p className={s.org}>{it.org}</p>
              <p className={s.role}>{it.role}</p>
              <time className={s.date}>{it.date}</time>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
