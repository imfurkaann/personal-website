"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";
import type { TimelineItem } from "./Timeline";
import { Heart } from "@/components/ui/Heart";
import s from "./Road.module.css";

// Sol alttan sağ üste yükselen patika (viewBox 1000x300). x tek yönlü artar.
const PATH =
  "M0,285 C140,290 220,215 330,205 C440,195 440,150 520,140 C620,128 700,70 800,50 C880,34 940,25 1000,15";
// Zemin: patikanın iki yana uzatılmış, aşağı kapanan hâli.
const HILL = `M-460,292 L0,285 ${PATH.slice(PATH.indexOf("C"))} L1280,5 L1280,560 L-460,560 Z`;
const FAR = "M-460,215 C-200,150 150,250 420,160 S 860,70 1280,10 L1280,560 L-460,560 Z";

const NODES: [number, number][] = [
  [0, 95],
  [50, 47.85],
  [100, 5],
];

// Dar ekran: yukarıdan aşağı inen, kıvrımlı dikey patika (viewBox 600x1000, y tek yönlü artar).
const PATH_V = "M70,0 C70,125 190,125 190,250 C190,375 110,375 110,500 C110,625 200,625 200,750 C200,875 100,875 100,1000";
const NODES_V: [number, number][] = [
  [11.67, 0],
  [18.33, 50],
  [16.67, 100],
];
const OB_V: [number, number][] = [
  [20.86, 12],
  [31.55, 27],
  [22.98, 60],
  [32.26, 80],
];
const NARROW = "(max-width: 899px)";
function subscribeNarrow(cb: () => void) {
  const m = window.matchMedia(NARROW);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}

type Shard = { d: string; fx: number; fy: number; r: number };
type Ob = { x: number; y: number; kind: "rock" | "log" | "boulder" | "wall"; mode: "hop" | "smash"; h: number; vb: string; w: string; shards: Shard[]; extra?: string };

// Engeller: patikaya gömülü çizimler. smash olanlar parçalara ayrılıp uçar.
const OBSTACLES: Ob[] = [
  {
    x: 0.12, y: 89.88, kind: "rock", mode: "hop", h: 1.5, vb: "0 0 40 30", w: "2.2rem",
    shards: [{ d: "M3,28 L6,14 L16,6 L28,9 L37,20 L38,28 Z", fx: 0, fy: 0, r: 0 }],
    extra: "M16,6 L14,18 L24,22 M28,9 L24,22",
  },
  {
    x: 0.28, y: 71.32, kind: "log", mode: "hop", h: 2.6, vb: "0 0 56 26", w: "3.8rem",
    shards: [{ d: "M6,5 H48 A7,8 0 0 1 48,23 H6 A7,8 0 0 1 6,5 Z", fx: 0, fy: 0, r: 0 }],
    extra: "M48,9 A3,4 0 1 0 48,19 A3,4 0 1 0 48,9 M14,10 H34 M12,17 H40",
  },
  {
    x: 0.55, y: 44.99, kind: "boulder", mode: "smash", h: 0, vb: "0 0 54 46", w: "4.4rem",
    shards: [
      { d: "M3,42 L2,24 L12,10 L26,22 L22,42 Z", fx: -3.2, fy: -3, r: -50 },
      { d: "M12,10 L28,2 L44,10 L38,24 L26,22 Z", fx: 0.4, fy: -5.4, r: 35 },
      { d: "M38,24 L44,10 L52,26 L50,42 L40,42 Z", fx: 3.6, fy: -3.4, r: 60 },
      { d: "M22,42 L26,22 L38,24 L40,42 Z", fx: 1.4, fy: -1.6, r: -25 },
    ],
    extra: "M26,22 L24,31 L30,36",
  },
  {
    x: 0.78, y: 18.18, kind: "wall", mode: "smash", h: 0, vb: "0 0 48 56", w: "4.2rem",
    shards: [
      { d: "M2,4 H22 V18 H2 Z", fx: -3.4, fy: -4.6, r: -70 },
      { d: "M24,4 H46 V18 H24 Z", fx: 3.2, fy: -5.2, r: 55 },
      { d: "M2,20 H14 V34 H2 Z", fx: -3.8, fy: -2.6, r: 80 },
      { d: "M16,20 H38 V34 H16 Z", fx: 0.2, fy: -4.2, r: -35 },
      { d: "M40,20 H46 V34 H40 Z", fx: 4.2, fy: -3, r: 90 },
      { d: "M2,36 H22 V52 H2 Z", fx: -2.6, fy: -2.2, r: -45 },
      { d: "M24,36 H46 V52 H24 Z", fx: 2.6, fy: -2.4, r: 40 },
    ],
  },
];

const CONFETTI = ["#c0ec5e", "#f6559f", "#1f3dff", "#141414", "#aadf37", "#ef2583", "#c0ec5e", "#1f3dff"];

type Props = { items: TimelineItem[]; popupLabel: string; title: string };

/** Sabitlenen yatay patika: çubuk adam noktaların üstünde ilerler, engelleri aşar, her durakta daha güçlenir. */
export function Road({ items, popupLabel, title }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const road = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const n = items.length;
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const geo = narrow
    ? { path: PATH_V, nodes: NODES_V, vbw: 600, vbh: 1000, vertical: true }
    : { path: PATH, nodes: NODES, vbw: 1000, vbh: 300, vertical: false };
  const obPos = (o: Ob, i: number) => (narrow ? { x: OB_V[i][0], y: OB_V[i][1], p: [0.12, 0.27, 0.6, 0.8][i] } : { x: o.x * 100, y: o.y, p: o.x });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    let idle = 0;
    let shakeT = 0;
    let prevBroken = 0;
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
        q = geo.vertical ? pt.y / geo.vbh : pt.x / geo.vbw;
        h.style.left = `${(pt.x / geo.vbw) * 100}%`;
        h.style.top = `${(pt.y / geo.vbh) * 100}%`;
        let lift = 0;
        let punch = false;
        OBSTACLES.forEach((o, oi) => {
          const d = Math.abs(q - obPos(o, oi).p);
          if (o.mode === "hop" && d < 0.055) lift = Math.max(lift, o.h * (1 - (d / 0.055) ** 2));
          if (o.mode === "smash" && d < 0.05 && q >= o.x - 0.05) punch = true;
        });
        const power = q >= 0.65 ? 2 : q >= 0.35 ? 1 : 0;
        if (q >= 0.999) lift = 1.9;
        else if (power === 2) lift += 0.55 + Math.sin(q * 90) * 0.12;
        h.dataset.power = String(power);
        h.dataset.punch = String(punch);
        h.dataset.win = String(q >= 0.999);
        h.dataset.air = String(lift > 0.25 && !(q >= 0.999));
        h.dataset.moving = "1";
        h.style.setProperty("--lift", lift.toFixed(3));
        (h.firstElementChild as HTMLElement).style.transform = `translateY(${(-lift).toFixed(3)}rem)`;
        window.clearTimeout(idle);
        idle = window.setTimeout(() => {
          h.dataset.moving = "0";
        }, 160);
      }
      el.style.setProperty("--q", q.toFixed(4));
      let broken = 0;
      obs.forEach((o, i) => {
        const def = OBSTACLES[i];
        const b = def.mode === "smash" && q >= obPos(def, i).p - 0.01;
        if (b) broken++;
        o.dataset.broken = String(b);
      });
      if (broken > prevBroken && road.current) {
        road.current.dataset.shake = "1";
        window.clearTimeout(shakeT);
        shakeT = window.setTimeout(() => {
          if (road.current) road.current.dataset.shake = "0";
        }, 420);
      }
      prevBroken = broken;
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
      window.clearTimeout(shakeT);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, n, narrow]);

  return (
    <div ref={track} className={s.track} data-reached="0" data-done="false">
      <div className={s.stage}>
        <h2 className={`${s.title} h-xl`}>{title}</h2>
        <div className={s.sky} aria-hidden="true">
          <i className={s.cloud} style={{ "--cx": "14%", "--cy": "26%", "--cs": "1", "--par": "-4rem" } as CSSProperties} />
          <i className={s.cloud} style={{ "--cx": "58%", "--cy": "20%", "--cs": "0.7", "--par": "-2.2rem" } as CSSProperties} />
          <i className={s.cloud} style={{ "--cx": "82%", "--cy": "42%", "--cs": "0.85", "--par": "-3rem" } as CSSProperties} />
        </div>
        <div ref={road} className={s.road} data-shake="0">
          {!narrow ? (
          <svg className={s.land} viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="hillFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--tile)" />
                <stop offset="1" stopColor="var(--bg)" />
              </linearGradient>
              <linearGradient id="farFade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--tile)" stopOpacity="0.55" />
                <stop offset="1" stopColor="var(--bg)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={FAR} fill="url(#farFade)" />
            <path d={HILL} fill="url(#hillFade)" />
          </svg>
          ) : null}
          <svg className={s.bed} viewBox={`0 0 ${geo.vbw} ${geo.vbh}`} preserveAspectRatio="none" aria-hidden="true">
            <path d={geo.path} />
          </svg>
          <svg className={s.fill} viewBox={`0 0 ${geo.vbw} ${geo.vbh}`} preserveAspectRatio="none" aria-hidden="true">
            <path ref={path} d={geo.path} />
          </svg>

          {OBSTACLES.map((o, oi) => (
            <div
              key={o.kind}
              data-ob
              data-broken="false"
              className={`${s.ob} ${s[o.kind]}`}
              style={{ left: `${obPos(o, oi).x}%`, top: `${obPos(o, oi).y}%`, width: o.w }}
              aria-hidden="true"
            >
              <svg viewBox={o.vb} className={s.obArt}>
                {o.shards.map((sh, i) => (
                  <path
                    key={i}
                    className={s.shard}
                    d={sh.d}
                    style={{ "--fx": `${sh.fx}rem`, "--fy": `${sh.fy}rem`, "--fr": `${sh.r}deg` } as CSSProperties}
                  />
                ))}
                {o.extra ? <path className={s.detail} d={o.extra} /> : null}
              </svg>
              {o.mode === "smash" ? (
                <>
                  <span className={s.ring} />
                  <span className={s.sparks}>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                      <b key={i} style={{ "--a": `${i * 60 - 150}deg` } as CSSProperties} />
                    ))}
                  </span>
                </>
              ) : null}
            </div>
          ))}

          <div ref={hero} className={s.hero} data-power="0" data-punch="false" data-moving="0" data-win="false" data-air="false" aria-hidden="true">
            <span className={s.shadow} />
            <span className={`${s.dust} ${s.d1}`} />
            <span className={`${s.dust} ${s.d2}`} />
            <div className={s.heroInner}>
              <svg viewBox="-14 -12 76 80" className={s.fig}>
                <g className={s.rays}>
                  {Array.from({ length: 10 }, (_, i) => (
                    <path key={i} d="M24,-4 L24,-12" transform={`rotate(${i * 36} 24 28)`} />
                  ))}
                </g>
                <circle className={s.aura} cx="24" cy="28" r="26" />
                <path className={s.cape} d="M24,19 C12,22 4,34 0,52 C10,46 18,44 24,38 Z" />
                <g className={s.legB}>
                  <path d="M24,38 L24,48" />
                  <g className={s.shinB}><path d="M24,48 L24,58" /></g>
                </g>
                <g className={s.armB}>
                  <path d="M24,21 L24,29" />
                  <g className={s.foreB}><path d="M24,29 L24,37" /></g>
                </g>
                <path d="M24,16 L24,38" />
                <g className={s.legF}>
                  <path d="M24,38 L24,48" />
                  <g className={s.shinF}><path d="M24,48 L24,58" /></g>
                </g>
                <circle className={s.head} cx="24" cy="9" r="6.5" />
                <circle className={s.eye} cx="27" cy="8.4" r="1.1" />
                <path className={s.band} d="M18,6.5 C23,5 26,5 30,6.5 M18,6.5 C12,4 8,8 4,6 M18,6.5 C12,8 9,12 5,12" />
                <g className={s.armF}>
                  <path d="M24,21 L24,29" />
                  <g className={s.foreF}><path d="M24,29 L24,37" /></g>
                </g>
                <g className={s.bolts}>
                  <path d="M-8,8 l6,-6 l-2,8 l6,-4" />
                  <path d="M52,6 l6,6 l-8,0 l6,6" />
                  <path d="M-6,38 l7,-3 l-3,6 l6,-1" />
                </g>
              </svg>
              <span className={s.speed}><i /><i /><i /></span>
              <Heart className={s.love} />
            </div>
          </div>

          <ol className={s.stops}>
            {items.map((it, i) => (
              <li
                key={it.org}
                className={s.stop}
                data-i={i + 1}
                data-last={i === n - 1}
                style={{ left: `${geo.nodes[i][0]}%`, top: `${geo.nodes[i][1]}%`, "--nx": geo.nodes[i][0] } as CSSProperties}
              >
                <div className={s.pop}>
                  <p className={s.popOrg}>{it.org}</p>
                  <p className={s.popRole}>{it.role}</p>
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
                {i === n - 1 ? (
                  <span className={s.confetti} aria-hidden="true">
                    {CONFETTI.map((c, k) => (
                      <b key={k} style={{ "--c": c, "--a": `${k * 45 - 100}deg`, "--d": `${3.4 + (k % 3) * 0.9}rem` } as CSSProperties} />
                    ))}
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
