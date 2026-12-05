"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type Ref } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { StepIcon, type StepKey } from "./ProcessIcons";
import s from "./Process.module.css";

export type ProcessStep = { key: StepKey; label: string; title: string; text: string; chips: string[] };

type Props = {
  heading: ReactNode;
  steps: ProcessStep[];
  scenes: ReactNode[];
  stageTitle: string;
  stepsLabel: string;
  toolsLabel: string;
};

// Sabitlenen sahne yalnızca geniş, yeterince yüksek, fareli ekranda ve hareket açıkken. CSS'teki sorguyla aynı.
const PIN = "(min-width: 900px) and (hover: hover) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

function subscribe(cb: () => void) {
  const m = window.matchMedia(PIN);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

/** Süreç bölümü: geniş ekranda sabitlenen pencere ve adım çubuğu, diğerlerinde alt alta bloklar. */
export function ProcessTrack(props: Props) {
  const pinned = useSyncExternalStore(subscribe, () => window.matchMedia(PIN).matches, () => true);
  return pinned ? <Pinned {...props} /> : <Stacked {...props} />;
}

function Frame({ title, children, style, stageRef }: { title: string; children: ReactNode; style?: CSSProperties; stageRef?: Ref<HTMLDivElement> }) {
  return (
    <div className={s.frame} aria-hidden="true">
      <div className={s.bar}>
        <span className={s.dot} />
        <span className={s.dot} />
        <span className={s.dot} />
        <span className={s.barTitle}>{title}</span>
      </div>
      <div ref={stageRef} className={s.stage} style={style}>
        {children}
      </div>
    </div>
  );
}

function Caption({ step, toolsLabel }: { step: ProcessStep; toolsLabel: string }) {
  return (
    <>
      <h3 className={s.capTitle}>{step.title}</h3>
      <p className={s.capText}>{step.text}</p>
      <ul className={s.chips} aria-label={toolsLabel}>
        {step.chips.map((c) => (
          <li key={c} className={s.chip}>
            {c}
          </li>
        ))}
      </ul>
    </>
  );
}

function Pinned({ heading, steps, scenes, stageTitle, stepsLabel, toolsLabel }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const n = steps.length;

  useEffect(() => {
    const el = track.current;
    const st = stage.current;
    const ol = bar.current;
    if (!el || !st || !ol) return;
    let raf = 0;
    let last = -1;
    let visible = true;

    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      const step = Math.min(n - 1, Math.floor(p * n));
      // Adımın son %15'inde sahne son hâlinde bekler.
      const sp = Math.min(1, (p * n - step) / 0.85);
      for (const target of [st, ol]) {
        target.style.setProperty("--p", p.toFixed(4));
        target.style.setProperty("--sp", sp.toFixed(4));
        target.dataset.step = String(step);
      }
      if (step !== last) {
        last = step;
        setActive(step);
      }
    };
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    // Ekran dışındayken ölçüm yapılmaz; çıkarken son değer bir kez yazılır.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!raf) raf = requestAnimationFrame(update);
    });
    io.observe(el);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [n]);

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + r.top + (span * (i + 0.02)) / n, behavior: "smooth" });
  };

  return (
    <div ref={track} className={s.track} style={{ "--n": n } as CSSProperties}>
      <div className={s.pin}>
        {heading}
        <ol ref={bar} className={s.steps} aria-label={stepsLabel} data-step="0">
          {steps.map((step, i) => (
            <li key={step.key} className={s.stepItem} style={{ "--i": i } as CSSProperties}>
              <button
                type="button"
                className={`pill ${s.step}`}
                aria-current={i === active ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                <StepIcon step={step.key} className={s.stepIcon} />
                {step.label}
              </button>
              {i < n - 1 && <span className={s.line} aria-hidden="true" />}
            </li>
          ))}
        </ol>
        <Frame title={stageTitle} stageRef={stage}>
          {scenes.map((scene, i) => (
            <div key={i} className={s.slot} data-on={i === active} style={{ "--i": i } as CSSProperties}>
              {scene}
            </div>
          ))}
        </Frame>
        <div className={s.captions}>
          {steps.map((step, i) => (
            <div key={step.key} className={s.caption} data-on={i === active}>
              <Caption step={step} toolsLabel={toolsLabel} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stacked({ heading, steps, scenes, stageTitle, toolsLabel }: Props) {
  return (
    <div className="wrap">
      {heading}
      <ol className={s.blocks}>
        {steps.map((step, i) => (
          <li key={step.key}>
            <Reveal className={s.block}>
              <p className={s.blockHead}>
                <span className={`pill ${s.step}`}>
                  <StepIcon step={step.key} className={s.stepIcon} />
                  {step.label}
                </span>
                <span className={s.num} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
                </span>
              </p>
              <Frame title={stageTitle} style={{ "--sp": 1, "--p": 1 } as CSSProperties}>
                {scenes[i]}
              </Frame>
              <div className={s.caption} data-on="true">
                <Caption step={step} toolsLabel={toolsLabel} />
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </div>
  );
}
