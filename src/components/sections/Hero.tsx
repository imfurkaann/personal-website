import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import { HeroTrack } from "@/components/hero/HeroTrack";
import { Parallax } from "@/components/hero/Parallax";
import { StippleCanvas } from "@/components/hero/StippleCanvas";
import { PORTRAIT_SRC } from "@/components/hero/portrait";
import s from "@/components/hero/Hero.module.css";

const LAYERS = 3;
const MOBILE_WORDS = 18;

// Kelimeler yüzün çevresinde bir halkaya dağılır ve dışarı doğru süzülür (deterministik yerleşim).
function wordStyle(i: number, total: number): CSSProperties {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const ang = (i / total) * Math.PI * 2 + r(1) * 0.6;
  const ring = 0.3 + r(2) * 0.16;
  const drift = 6 + r(3) * 8;
  const dur = 11 + r(4) * 7;
  return {
    left: `${(50 + Math.cos(ang) * ring * 100).toFixed(2)}%`,
    top: `${(56 + Math.sin(ang) * ring * 90).toFixed(2)}%`,
    "--dx": `${(Math.cos(ang) * drift).toFixed(2)}vw`,
    "--dy": `${(Math.sin(ang) * drift).toFixed(2)}vh`,
    "--r": `${((r(5) - 0.5) * 24).toFixed(1)}deg`,
    animationDuration: `${dur.toFixed(2)}s`,
    animationDelay: `${(-r(6) * dur).toFixed(2)}s`,
  } as CSSProperties;
}

export async function Hero() {
  const t = await getTranslations("hero");
  const words = t.raw("words") as string[];

  return (
    <HeroTrack id="home" className={s.track}>
      <div className={s.pin}>
        <Parallax className={s.words}>
          {Array.from({ length: LAYERS }, (_, layer) => (
            <div key={layer} className={`${s.layer} ${s[`l${layer}`]}`}>
              {words.map((w, i) =>
                i % LAYERS === layer ? (
                  <span key={i} className={`${s.word} ${i >= MOBILE_WORDS ? s.extra : ""}`} style={wordStyle(i, words.length)}>
                    {w}
                  </span>
                ) : null,
              )}
            </div>
          ))}
        </Parallax>

        <div className={s.copy}>
          <div className={s.copyA}>
            <h1 className={s.title}>
              <span className={s.line}>{t("a1")}</span>
              <span className={`${s.line} ${s.grey}`}>{t("a2")}</span>
            </h1>
            <p className={s.sub}>{t("aSub")}</p>
          </div>
          <div className={s.copyB}>
            <h2 className={s.title}>
              <span className={s.line}>{t("b1")}</span>
              <span className={`${s.line} ${s.grey}`}>{t("b2")}</span>
            </h2>
            <p className={s.sub}>{t("bSub")}</p>
          </div>
        </div>

        <div className={s.stage}>
          <StippleCanvas src={PORTRAIT_SRC} alt={t("portraitAlt")} className={s.canvas} />
          <div className={s.note} aria-hidden="true">
            <span>{t("note")}</span>
            <svg viewBox="0 0 60 48" className={s.arrow}>
              <path d="M6 6c10 2 28 8 36 30" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M34 32l8 6 3-10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className={s.bubble}>{t("hello")}</p>
          <svg viewBox="0 0 220 90" className={s.glasses} aria-hidden="true">
            <defs>
              <linearGradient id="lens" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.85" />
                <stop offset="0.7" stopColor="var(--brand)" stopOpacity="0.22" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path className={s.arm} d="M10 34 L2 30 M210 34 L218 30" />
            <path className={s.bridge} d="M98 36 Q110 26 122 36" />
            <rect className={s.lens} x="10" y="14" width="88" height="62" rx="24" />
            <rect className={s.lens} x="122" y="14" width="88" height="62" rx="24" />
            <path className={s.shine} d="M26 30 Q30 24 40 22 M138 30 Q142 24 152 22" />
            <circle className={s.rivet} cx="14" cy="26" r="2" />
            <circle className={s.rivet} cx="206" cy="26" r="2" />
          </svg>
          <div className={`${s.note} ${s.itsMe}`} aria-hidden="true">
            <span>{t("itsMe")}</span>
          </div>
        </div>
      </div>
    </HeroTrack>
  );
}
