"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useScrollProgress } from "@/lib/useScrollProgress";

type Props = { id: string; className?: string; children: ReactNode };

/** Yüksek kaydırma izi: ilerlemeyi `--p` olarak yazar, içindeki sahne sabitlenir. */
export function HeroTrack({ id, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref);
  // Bulanıklık filtresi pahalı: yalnızca sahne gerçekten kaybolmaya başlayınca açılır.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const p = parseFloat(el.style.getPropertyValue("--p") || "0");
      const on = p > 0.05 ? "1" : "0";
      if (el.dataset.fx !== on) el.dataset.fx = on;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <section ref={ref} id={id} className={className} data-fx="0">
      {children}
    </section>
  );
}
