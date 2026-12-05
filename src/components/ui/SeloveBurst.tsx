"use client";

import Image from "next/image";
import { useEffect, type CSSProperties } from "react";
import { Heart } from "./Heart";
import s from "./SeloveBurst.module.css";

const COLORS = ["#f6559f", "#ef2583", "#c0ec5e", "#ff8fc0", "#f6559f", "#fff"];
const HEARTS = Array.from({ length: 20 }, (_, i) => ({
  a: (i / 20) * 360 + (i % 3) * 9,
  d: 9 + (i % 5) * 2.8,
  c: COLORS[i % COLORS.length],
  z: 0.7 + (i % 4) * 0.3,
  t: (i % 6) * 0.05,
}));

/** FÇ'ye üç tıklayınca: bir sticker kedi, "selove" hapı ve kalp konfetisi. Kısa sürede kendiliğinden kapanır. */
export function SeloveBurst({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onDone, 3600);
    return () => window.clearTimeout(id);
  }, [onDone]);
  return (
    <div className={s.layer} aria-hidden="true">
      <div className={s.card}>
        <div className={s.pair}>
        <div className={s.cat}>
          <Image src="/gifs/rose-cat.gif" alt="" width={200} height={284} unoptimized priority />
        </div>
        <div className={`${s.cat} ${s.kitten}`}>
          <Image src="/gifs/dancing-kitten.gif" alt="" width={200} height={200} unoptimized priority />
        </div>
        </div>
        <p className={`${s.word} pill`}>
          for my baby
          <Heart className={s.tail} />
        </p>
        <div className={s.burst}>
          {HEARTS.map((h, i) => (
            <Heart
              key={i}
              outline
              className={s.h}
              style={{ "--a": `${h.a}deg`, "--d": `${h.d}rem`, "--z": h.z, "--t": `${h.t + 0.25}s`, color: h.c } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
