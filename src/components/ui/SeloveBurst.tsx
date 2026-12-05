"use client";

import { useEffect, type CSSProperties } from "react";
import { Heart } from "./Heart";
import s from "./SeloveBurst.module.css";

const COLORS = ["#f6559f", "#ef2583", "#c0ec5e", "#1f3dff", "#f6559f", "#ff8fc0"];
const HEARTS = Array.from({ length: 22 }, (_, i) => ({
  a: (i / 22) * 360 + (i % 3) * 7,
  d: 9 + (i % 5) * 2.6,
  c: COLORS[i % COLORS.length],
  z: 0.6 + (i % 4) * 0.28,
  t: (i % 6) * 0.04,
}));

/** Üç tıklamayla açılan: "selove" yazısı ve kalp konfetisi. Kısa sürede kendiliğinden kapanır. */
export function SeloveBurst({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 3200);
    return () => window.clearTimeout(id);
  }, [onDone]);
  return (
    <div className={s.layer} aria-hidden="true">
      <div className={s.burst}>
        {HEARTS.map((h, i) => (
          <Heart
            key={i}
            className={s.h}
            style={{ "--a": `${h.a}deg`, "--d": `${h.d}rem`, "--z": h.z, "--t": `${h.t}s`, color: h.c } as CSSProperties}
          />
        ))}
      </div>
      <p className={s.word}>
        {"selove".split("").map((ch, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>{ch}</span>
        ))}
        <Heart className={s.tail} />
      </p>
    </div>
  );
}
