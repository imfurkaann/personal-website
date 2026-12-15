"use client";

import { useEffect } from "react";

const MAX_STEP = 80; // tek tekerlek vuruşunda en fazla bu kadar piksel
const MAX_LEAD = 320; // hedef, görünür konumdan en fazla bu kadar öndedir
const EASE = 0.12; // her karede hedefe yaklaşma oranı

/** Fare tekerleğinin hızını sınırlar ve yumuşatır; animasyonlar kaçmasın. Dokunmatik ve klavye etkilenmez. */
export function ScrollGovernor() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;

    let target = window.scrollY;
    let raf = 0;
    let lockUntil = 0;
    let lockDir = 0;
    const max = () => document.documentElement.scrollHeight - window.innerHeight;

    const tick = () => {
      const diff = target - window.scrollY;
      if (Math.abs(diff) < 0.5) {
        window.scrollTo({ top: target, behavior: "instant" });
        raf = 0;
        return;
      }
      window.scrollTo({ top: window.scrollY + diff * EASE, behavior: "instant" });
      raf = requestAnimationFrame(tick);
    };

    // Programlı kaydırma (başa dön, menü) başlarken eski hedef bırakılır; atalet olayları sayfayı geri çekmesin.
    const onProgrammatic = (e: Event) => {
      lockDir = (e as CustomEvent<number>).detail;
      lockUntil = performance.now() + 1200;
      cancelAnimationFrame(raf);
      raf = 0;
      target = window.scrollY;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (performance.now() < lockUntil && Math.sign(e.deltaY) !== lockDir) {
        e.preventDefault();
        return;
      }
      const el = e.target as HTMLElement | null;
      if (el?.closest("textarea, [data-native-scroll]")) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const step = Math.max(-MAX_STEP, Math.min(MAX_STEP, e.deltaY * unit));
      if (!raf) target = window.scrollY;
      target = Math.max(window.scrollY - MAX_LEAD, Math.min(window.scrollY + MAX_LEAD, target + step));
      target = Math.max(0, Math.min(max(), target));
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Bağlantı, klavye ya da çubuk sürüklemesi sayfayı kendisi kaydırırsa hedefi eşitle.
    const onScroll = () => {
      if (!raf) target = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("programmatic-scroll", onProgrammatic);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("programmatic-scroll", onProgrammatic);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
