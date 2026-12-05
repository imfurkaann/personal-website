"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import s from "./Bio.module.css";

type Props = { lead: string[]; lines: string[] };

// Metin işaretleri: {{Kurum}} = hap etiketi, [[kelime|renk]] = renkli hap (blue, pink, lime, ink).
const token = /(\{\{[^}]+\}\}|\[\[[^\]]+\]\])/g;

function parse(text: string, chipTilt = false): ReactNode[] {
  return text.split(token).filter(Boolean).map((part, i) => {
    if (part.startsWith("{{")) {
      // TODO(görsel): kurum logoları gelince metin etiketi yerine logo konur
      return (
        <span key={i} className={`${s.chip} ${chipTilt ? s.chipAlt : ""}`}>
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith("[[")) {
      const [word, kind] = part.slice(2, -2).split("|");
      return (
        <span key={i} className={`${s.vt} ${s[kind] ?? ""}`} data-kind={kind}>
          {word}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

const sticky = "(min-width: 901px) and (hover: hover) and (min-height: 640px)";

/** Kısa tanıtım: üstte soluk bağlam satırı, altında kaydırdıkça sırayla yanan, renkli hap kelimeli satırlar. */
export function Bio({ lead, lines }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = root.current;
    const box = track.current;
    if (!el || !box) return;
    const rows = [...el.querySelectorAll<HTMLElement>("[data-row]")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const intro = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add(s.in);
          intro.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    intro.observe(el);

    if (reduced) {
      el.classList.add(s.in);
      rows.forEach((r) => r.classList.add(s.lit));
      return () => intro.disconnect();
    }

    let cleanup = () => {};
    const setup = () => {
      cleanup();
      if (window.matchMedia(sticky).matches) {
        // Sabitlenen sahne: ilerleme eşikleri satırları sırayla yakar.
        let raf = 0;
        const th = rows.map((_, i) => 0.1 + (i * 0.8) / rows.length);
        const update = () => {
          raf = 0;
          const r = box.getBoundingClientRect();
          const span = r.height - window.innerHeight;
          const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
          rows.forEach((row, i) => row.classList.toggle(s.lit, p >= th[i]));
        };
        const onScroll = () => {
          if (!raf) raf = requestAnimationFrame(update);
        };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        cleanup = () => {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
          cancelAnimationFrame(raf);
        };
      } else {
        // Küçük ekran: her satır ekranın ortasına gelince yanar.
        const io = new IntersectionObserver(
          (entries) =>
            entries.forEach((e) => {
              if (e.isIntersecting) {
                (e.target as HTMLElement).classList.add(s.lit);
                io.unobserve(e.target);
              }
            }),
          { rootMargin: "0px 0px -35% 0px" },
        );
        rows.forEach((r) => io.observe(r));
        cleanup = () => io.disconnect();
      }
    };
    setup();
    const mq = window.matchMedia(sticky);
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      cleanup();
      intro.disconnect();
    };
  }, []);

  let chipIndex = 0;
  return (
    <div ref={track} className={s.track}>
      <div className="wrap">
        <h2 ref={root} className={s.bio}>
          <span className={s.lead}>
            {lead.map((part, i) => {
              const isChip = part.includes("{{");
              const tilt = isChip && chipIndex++ % 2 === 1;
              return (
                <span key={i} className={s.tw} style={{ "--i": i } as CSSProperties}>
                  {parse(part, tilt)}
                </span>
              );
            })}
          </span>
          {lines.map((line, i) => (
            <span key={i} data-row className={s.row} style={{ "--l": i } as CSSProperties}>
              {parse(line)}
            </span>
          ))}
        </h2>
      </div>
    </div>
  );
}
