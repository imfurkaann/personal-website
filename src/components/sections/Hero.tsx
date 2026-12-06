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
          <svg viewBox="-8 -6 216 112" className={s.glasses} aria-hidden="true">
            <defs>
              <linearGradient id="gl-frame" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className={s.stHi} />
                <stop offset="0.18" className={s.stMid} />
                <stop offset="0.7" className={s.stLo} />
                <stop offset="1" className={s.stMid} />
              </linearGradient>
              <linearGradient id="gl-glass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className={s.stBlue} stopOpacity="0.6" />
                <stop offset="0.38" className={s.stBlue} stopOpacity="0.1" />
                <stop offset="1" className={s.stWhite} stopOpacity="0.05" />
              </linearGradient>
              <linearGradient id="gl-shade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#000" stopOpacity="0.18" />
                <stop offset="0.3" stopColor="#000" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="gl-band" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" className={s.stWhite} stopOpacity="0" />
                <stop offset="0.5" className={s.stWhite} stopOpacity="0.4" />
                <stop offset="1" className={s.stWhite} stopOpacity="0" />
              </linearGradient>
              <radialGradient id="gl-rivet" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" className={s.stWhite} />
                <stop offset="1" className={s.stRivet} />
              </radialGradient>
              <clipPath id="gl-clip">
                <path d="M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" />
              </clipPath>
              <clipPath id="gl-clip-r">
                <path d="M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" transform="translate(200 0) scale(-1 1)" />
              </clipPath>
              <g id="gl-lens">
                <path d="M12 26 L-3 24.5 Q-6.5 24.3 -6.5 28 L-6.5 33 Q-6.5 36.5 -3 36.6 L12 37.5 Z" className={s.frame} />
                <path d="M25 19 H73 A17 17 0 0 1 90 36 V57 A24 24 0 0 1 66 81 H30 A20 20 0 0 1 10 61 V34 A15 15 0 0 1 25 19 Z M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" fillRule="evenodd" transform="translate(0 1.5)" className={s.edge} />
                <path d="M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" fill="url(#gl-glass)" />
                <path d="M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" fill="url(#gl-shade)" />
                <g clipPath="url(#gl-clip)">
                  <path d="M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" className={s.innerShadow} />
                </g>
                <path d="M25 19 H73 A17 17 0 0 1 90 36 V57 A24 24 0 0 1 66 81 H30 A20 20 0 0 1 10 61 V34 A15 15 0 0 1 25 19 Z M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" fillRule="evenodd" fill="url(#gl-frame)" />
                <path d="M11.3 34 A13.7 13.7 0 0 1 25 20.3 H73 A15.7 15.7 0 0 1 88.7 36" className={s.hiTop} />
                <path d="M11.6 31 A13.4 13.4 0 0 1 21 21.3" className={s.hiSpec} />
                <path d="M30 28 H70 A14 14 0 0 1 84 42 V54 A22 22 0 0 1 62 76 H33 A17 17 0 0 1 16 59 V42 A14 14 0 0 1 30 28 Z" className={s.rimLight} />
                <circle cx="14.2" cy="27.4" r="2.1" className={s.rivetRing} />
                <circle cx="14.2" cy="27.4" r="1.5" fill="url(#gl-rivet)" />
              </g>
            </defs>
            <use href="#gl-lens" />
            <use href="#gl-lens" transform="translate(200 0) scale(-1 1)" />
            <path
              className={s.frame}
              fillRule="evenodd"
              d="M85 30.5 Q100 24.5 115 30.5 L115 42.5 Q100 33.5 85 42.5 Z M100 31.4 a2.6 2.6 0 1 0 0.01 0 Z M99 36.5 L101 36.5 L101.6 37.9 L98.4 37.9 Z"
            />
            <path className={s.hiTop} d="M87 30.2 Q100 25.6 113 30.2" />
            <g clipPath="url(#gl-clip)">
              <path d="M26 80 L44 80 L62 24 L48 24 Z" fill="url(#gl-band)" />
              <path d="M52 80 L57 80 L75 24 L71 24 Z" fill="url(#gl-band)" opacity="0.7" />
            </g>
            <g clipPath="url(#gl-clip-r)">
              <path d="M126 80 L144 80 L162 24 L148 24 Z" fill="url(#gl-band)" />
              <path d="M152 80 L157 80 L175 24 L171 24 Z" fill="url(#gl-band)" opacity="0.7" />
            </g>
          </svg>
          <div className={`${s.note} ${s.itsMe}`} aria-hidden="true">
            <span>{t("itsMe")}</span>
          </div>
        </div>
      </div>
    </HeroTrack>
  );
}
