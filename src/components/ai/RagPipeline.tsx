"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import styles from "./Ai.module.css";

type Step = { label: string; text: string };
type Props = { title: string; hint: string; steps: Step[] };

/** Görünüme girince adımlar sırayla yanar; adıma tıklayınca ya da odaklanınca açıklaması açılır. */
export function RagPipeline({ title, hint, steps }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(0);
  const [open, setOpen] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        timer = setInterval(() => {
          n += 1;
          setLit(n);
          if (n >= steps.length) clearInterval(timer);
        }, 550);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(timer);
    };
  }, [reduced, steps.length]);

  return (
    <div ref={ref} className={styles.pipe}>
      <div className={styles.stage}>
        <div className={styles.pipeHead}>
          <h3 className={styles.pipeTitle}>{title}</h3>
          <p className={styles.hint}>{hint}</p>
        </div>
        <ol className={styles.steps}>
          {steps.map((s, n) => {
            const isOpen = open === n;
            return (
              <li key={s.label} className={`${styles.item} ${reduced || n < lit ? styles.lit : ""} ${isOpen ? styles.on : ""}`}>
                <div className={styles.rail} aria-hidden="true">
                  <span className={styles.node}>{n + 1}</span>
                  {n < steps.length - 1 && <span className={styles.seg} />}
                </div>
                <div>
                  <button
                    type="button"
                    className={styles.btn}
                    aria-expanded={isOpen}
                    aria-controls={`rag-step-${n}`}
                    onClick={() => setOpen(n)}
                    onFocus={() => setOpen(n)}
                  >
                    {s.label}
                  </button>
                  <div id={`rag-step-${n}`} className={styles.desc}>
                    <div>
                      <p>{s.text}</p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
