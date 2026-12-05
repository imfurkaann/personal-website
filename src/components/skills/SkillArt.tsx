import type { CSSProperties } from "react";
import styles from "./Skills.module.css";

export type ArtKind = "data" | "llm" | "image" | "tools";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

const dotsA: [number, number][] = [[32, 30], [58, 20], [46, 52], [72, 40], [26, 70]];
const dotsB: [number, number][] = [[124, 78], [148, 60], [170, 92], [138, 100], [176, 68]];

const bones = [
  "M100 38 V72", // gövde
  "M78 46 H122", // omuzlar
  "M78 46 L66 64 L60 84", // sol kol
  "M122 46 L134 62 L144 46", // sağ kol
  "M100 72 L86 94 L84 114", // sol bacak
  "M100 72 L114 94 L120 114", // sağ bacak
];
const joints: [number, number][] = [[100, 38], [78, 46], [122, 46], [66, 64], [134, 62], [100, 72], [86, 94], [114, 94]];

/** Kart çizimleri: dekoratif, görünüme girince bir kez oynar (CSS, `.is-in` ile tetiklenir). */
export function SkillArt({ kind }: { kind: ArtKind }) {
  return (
    <svg className={styles.art} viewBox="0 0 200 120" aria-hidden="true" focusable="false">
      {kind === "data" && (
        <>
          <path className={styles.split} d="M88 10 L108 110" pathLength={1} />
          {dotsA.map(([x, y], n) => (
            <circle key={n} className={styles.dot} style={i(n)} cx={x} cy={y} r={5} />
          ))}
          {dotsB.map(([x, y], n) => (
            <circle key={n} className={`${styles.dot} ${styles.dotB}`} style={i(n + 5)} cx={x} cy={y} r={5} />
          ))}
        </>
      )}
      {kind === "llm" && (
        <>
          <rect className={styles.doc} x={14} y={20} width={44} height={80} rx={5} />
          {[36, 48, 60, 72, 84].map((y) => (
            <path key={y} className={styles.docLine} d={`M22 ${y} H50`} />
          ))}
          <path className={styles.link} d="M62 60 H76 M122 60 H138" />
          {[26, 51, 76].map((y, n) => (
            <rect key={y} className={styles.chunk} style={i(n)} x={80} y={y} width={38} height={18} rx={4} />
          ))}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => (
              <rect
                key={`${r}${c}`}
                className={styles.vec}
                style={i(r * 4 + c)}
                x={144 + c * 12}
                y={30 + r * 25}
                width={9}
                height={9}
                rx={2}
              />
            )),
          )}
        </>
      )}
      {kind === "image" && (
        <>
          <circle className={styles.bone} style={i(0)} cx={100} cy={24} r={11} pathLength={1} />
          {bones.map((d, n) => (
            <path key={d} className={styles.bone} style={i(n + 1)} d={d} pathLength={1} />
          ))}
          {joints.map(([x, y], n) => (
            <circle key={n} className={styles.joint} style={i(n)} cx={x} cy={y} r={4} />
          ))}
        </>
      )}
      {kind === "tools" && (
        <>
          <rect className={styles.win} x={16} y={14} width={168} height={92} rx={8} />
          {[28, 38, 48].map((x) => (
            <circle key={x} className={styles.winDot} cx={x - 6} cy={26} r={3} />
          ))}
          {[
            { y: 46, w: 92, muted: false },
            { y: 64, w: 128, muted: true },
            { y: 82, w: 70, muted: false },
          ].map(({ y, w, muted }, n) => (
            <g key={y}>
              <path className={styles.prompt} d={`M28 ${y - 4} L33 ${y} L28 ${y + 4}`} />
              <rect
                className={`${styles.row} ${muted ? styles.rowMuted : ""}`}
                style={i(n)}
                x={40}
                y={y - 3}
                width={w}
                height={6}
                rx={3}
              />
            </g>
          ))}
          <rect className={styles.caret} x={116} y={79} width={6} height={12} rx={1} />
        </>
      )}
    </svg>
  );
}
