"use client";

import { useRef } from "react";
import { useScrollProgress } from "@/lib/useScrollProgress";
import s from "./About.module.css";

/** Kısa biyografi: kaydırma ilerlemesiyle kelime kelime soluk griden mürekkebe geçer. */
export function AboutScrub({ sentences }: { sentences: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref);
  const words = sentences.flatMap((sentence, si) =>
    sentence.split(" ").map((w, wi, arr) => ({ w: wi < arr.length - 1 || si < sentences.length - 1 ? w + " " : w })),
  );
  return (
    <div ref={ref} className={s.track} style={{ "--n": words.length } as React.CSSProperties}>
      <p className={s.pin}>
        {words.map((x, i) => (
          <span key={i} className={s.word} style={{ "--i": i } as React.CSSProperties}>
            {x.w}
          </span>
        ))}
      </p>
    </div>
  );
}
