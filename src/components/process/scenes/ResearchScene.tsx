import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import s from "./ResearchScene.module.css";

type Note = {
  id: "n1" | "n2" | "n3" | "n4" | "n5" | "n6" | "n7";
  x: number;
  y: number;
  r: number;
  a: number; // giriş başlangıcı (--sp)
  keep?: { dx: number; dy: number };
};

// Dağınık konumlar cqw biriminde; keep olanlar Bulgular sütununa taşınır.
const NOTES: Note[] = [
  { id: "n1", x: 4, y: 8, r: -2, a: 0.02 },
  { id: "n3", x: 14, y: 20, r: -1, a: 0.06, keep: { dx: 48, dy: -7 } },
  { id: "n2", x: 30, y: 6, r: 1.5, a: 0.1 },
  { id: "n5", x: 5, y: 34, r: 1.5, a: 0.14 },
  { id: "n4", x: 38, y: 24, r: 2, a: 0.18, keep: { dx: 24, dy: -2 } },
  { id: "n7", x: 40, y: 45, r: -1.5, a: 0.22 },
  { id: "n6", x: 28, y: 38, r: -2, a: 0.26, keep: { dx: 34, dy: -7 } },
];

export async function ResearchScene() {
  const t = await getTranslations("processResearch");
  const noiseIds = NOTES.filter((n) => !n.keep).map((n) => n.id);

  return (
    <div className={s.scene} data-scene="research" aria-hidden="true">
      <span className={s.sample}>{t("sample")}</span>
      <span className={s.badge}>{t("badge")}</span>
      <span className={s.colHead}>{t("findings")}</span>

      {NOTES.map((n) => {
        const style = {
          "--x": n.x,
          "--y": n.y,
          "--r": n.r,
          "--a": n.a,
          "--dx": n.keep?.dx ?? 0,
          "--dy": n.keep?.dy ?? 0,
          "--k": Math.max(0, noiseIds.indexOf(n.id)),
        } as CSSProperties;
        const isNoise = !n.keep;
        return (
          <div
            key={n.id}
            className={`${s.note} ${n.keep ? s.keep : s.noise}`}
            style={style}
          >
            {t(`notes.${n.id}`)}
            {isNoise && <span className={s.strike} />}
          </div>
        );
      })}

      <div className={s.ai}>
        <div className={s.aiHead}>
          <span className={s.dot} />
          {t("ai.label")}
        </div>
        <p className={s.aiText}>{t("ai.text")}</p>
        <div className={s.src}>
          <span>{t("ai.src1")}</span>
          <span>{t("ai.src2")}</span>
        </div>
      </div>

      <div className={s.decision}>
        <span className={s.decLabel}>{t("decision.label")}</span>
        <span className={s.decText}>{t("decision.text")}</span>
      </div>
    </div>
  );
}
