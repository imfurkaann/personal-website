"use client";

import { useEffect, type RefObject } from "react";

/**
 * Yüksek bir sarmalayıcı (track) içinde sabitlenen sahneler için ilerleme değişkeni.
 * track görünüme girdiğinde 0, çıktığında 1 olur; değer track'e `--p` olarak yazılır
 * (React durumu kullanılmaz, CSS calc() ile okunur). `--p` hep 0..1 aralığındadır.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, name = "--p") {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      el.style.setProperty(name, p.toFixed(4));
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
  }, [ref, name]);
}
