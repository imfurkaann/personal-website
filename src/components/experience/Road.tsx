"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { TimelineItem } from "./Timeline";
import s from "./Road.module.css";

// Sol alttan sağ üste yükselen patika (viewBox 1000x300). x tek yönlü artar.
const PATH =
  "M0,285 C140,290 220,215 330,205 C440,195 440,150 520,140 C620,128 700,70 800,50 C880,34 940,25 1000,15";

// Durak konumları patikanın üstünde (yüzde): x, y.
const NODES: [number, number][] = [
  [0, 95],
  [50, 47.85],
  [100, 5],
];

// Engeller: x (0..1 yol), y (yüzde), tür. hop = üstünden zıplar, smash = güçle parçalar.
const OBSTACLES = [
  { x: 0.12, y: 89.88, kind: "rock", mode: "hop", h: 1.3, blocks: 1 },
  { x: 0.28, y: 71.32, kind: "log", mode: "hop", h: 2.4, blocks: 2 },
  { x: 0.55, y: 44.99, kind: "boulder", mode: "smash", h: 0, blocks: 3 },
  { x: 0.78, y: 18.18, kind: "wall", mode: "smash", h: 0, blocks: 6 },
] as const;

type Props = { items: TimelineItem[]; popupLabel: string };

/** Sabitlenen yatay patika: çubuk adam noktaların üstünde ilerler, engelleri aşar, her durakta daha güçlenir. */
export function Road({ items, popupLabel }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const n = items.length;

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    let idle = 0;
    const obs = [...el.querySelectorAll<HTMLElement>("[data-ob]")];
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      const k = Math.min(1, Math.max(0, (p - 0.06) / 0.84));
      const pa = path.current;
      const h = hero.current;
      let q = k;
      if (pa && h) {
        const pt = pa.getPointAtLength(k * pa.getTotalLength());
        q = pt.x / 1000;
        h.style.left = `${q * 100}%`;
        h.style.top = `${(pt.y / 300) * 100}%`;
        let lift = 0;
        let punch = false;
        OBSTACLES.forEach((o) => {
          const d = Math.abs(q - o.x);
          if (o.mode === "hop" && d < 0.05) lift = Math.max(lift, o.h * (1 - (d / 0.05) ** 2));
          if (o.mode === "smash" && d < 0.05) punch = true;
        });
        const power = q >= 0.65 ? 2 : q >= 0.35 ? 1 : 0;
        if (q >= 0.999) lift = 1.9;
        else if (power === 2) lift += 0.5 + Math.sin(q * 90) * 0.12;
        h.dataset.power = String(power);
        h.dataset.punch = String(punch);
        h.dataset.win = String(q >= 0.999);
        h.dataset.moving = "1";
        (h.firstElementChild as HTMLElement).style.transform = `translateY(${(-lift).toFixed(3)}rem)`;
        window.clearTimeout(idle);
        idle = window.setTimeout(() => {
          h.dataset.moving = "0";
        }, 160);
      }
      el.style.setProperty("--q", q.toFixed(4));
      obs.forEach((o, i) => {
        const def = OBSTACLES[i];
        o.dataset.broken = String(def.mode === "smash" && q >= def.x - 0.01);
      });
      el.dataset.reached = String(
        items.reduce((c, _, i) => (q >= i / (n - 1) - 0.001 && p > 0.02 ? i + 1 : c), 0),
      );
      el.dataset.done = String(q >= 0.999);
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
      window.clearTimeout(idle);
    };
  }, [items, n]);

  return (
    <div ref={track} className={s.track} data-reached="0" data-done="false">
      <div className={s.stage}>
        <div className={s.road}>
          <svg className={s.bed} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path d={PATH} />
          </svg>
          <svg className={s.fill} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <path ref={path} d={PATH} />
          </svg>

          {OBSTACLES.map((o) => (
            <div
              key={o.kind}
              data-ob
              data-broken="false"
              className={`${s.ob} ${s[o.kind]}`}
              style={{ left: `${o.x * 100}%`, top: `${o.y}%` }}
              aria-hidden="true"
            >
              {Array.from({ length: o.blocks }, (_, b) => (
                <i key={b} style={{ "--dx": `${(b - (o.blocks - 1) / 2) * 1.6 + 0.8}rem`, "--dy": `${-2.2 - (b % 3) * 0.9}rem`, "--r": `${(b % 2 ? 1 : -1) * (40 + b * 25)}deg` } as CSSProperties} />
              ))}
            </div>
          ))}

          <div ref={hero} className={s.hero} data-power="0" data-punch="false" data-moving="0" data-win="false" aria-hidden="true">
            <div className={s.heroInner}>
              <svg viewBox="-12 -8 72 76" className={s.fig}>
                <circle className={s.aura} cx="24" cy="30" r="30" />
                <path className={s.cape} d="M24,18 Q6,22 0,46 L22,36 Z" />
                <g className={s.bolts}>
                  <path d="M-8,10 l6,-6 l-2,8 l6,-4" />
                  <path d="M52,6 l6,6 l-8,0 l6,6" />
                </g>
                <g className={s.legR}><path d="M24,38 L24,60" /></g>
                <g className={s.legL}><path d="M24,38 L24,60" /></g>
                <path d="M24,16 L24,38" />
                <g className={s.armB}><path d="M24,22 L24,38" /></g>
                <g className={s.armF}><path d="M24,22 L24,38" /></g>
                <circle className={s.head} cx="24" cy="10" r="6" />
              </svg>
            </div>
          </div>

          <ol className={s.stops}>
            {items.map((it, i) => (
              <li
                key={it.org}
                className={s.stop}
                data-i={i + 1}
                data-last={i === n - 1}
                style={{ left: `${NODES[i][0]}%`, top: `${NODES[i][1]}%` }}
              >
                <div className={s.pop}>
                  <p className={s.popLabel}>{popupLabel}</p>
                  <ul>
                    {it.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <span className={s.node}>
                  <svg viewBox="0 0 24 24" className={s.check} aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <p className={s.org}>{it.org}</p>
                <p className={s.role}>{it.role}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
