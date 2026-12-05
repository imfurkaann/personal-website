"use client";

import { useRef, type ReactNode } from "react";
import { useScrollProgress } from "@/lib/useScrollProgress";

type Props = { id: string; className?: string; children: ReactNode };

/** Yüksek kaydırma izi: ilerlemeyi `--p` olarak yazar, içindeki sahne sabitlenir. */
export function HeroTrack({ id, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref);
  return (
    <section ref={ref} id={id} className={className}>
      {children}
    </section>
  );
}
