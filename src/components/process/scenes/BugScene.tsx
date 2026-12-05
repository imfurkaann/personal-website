import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import s from "./BugScene.module.css";

const TESTS = ["test1", "test2", "test3", "test4", "test5", "test6"] as const;
const FAILING = new Set(["test2", "test4"]);

export async function BugScene() {
  const t = await getTranslations("processBug");

  return (
    <div className={s.scene} data-scene="bug" aria-hidden="true">
      <div className={s.top}>
        <div className={s.steps}>
          <span className={`${s.step} ${s.step1}`}>{t("step1")}</span>
          <span className={`${s.step} ${s.step2}`}>{t("step2")}</span>
        </div>
        <div className={s.counter}>
          <span className={s.counterLabel}>{t("errors")}</span>
          <span className={s.counterNums}>
            <b className={s.n2}>2</b>
            <b className={s.n0}>0</b>
          </span>
          <span className={s.bar}><i /></span>
        </div>
      </div>

      <div className={s.panels}>
        <div className={s.term}>
          <div className={s.termHead}>
            <span className={s.cmd}>{t("cmd")}</span>
            <span className={s.badges}>
              <span className={s.badgeFail}>
                <i className={s.dot} />
                {t("failedBadge")}
              </span>
              <span className={s.badgePass}>{t("passedBadge")}</span>
            </span>
          </div>
          <ul className={s.rows}>
            {TESTS.map((k, i) => (
              <li key={k} className={s.row} style={{ "--i": i } as CSSProperties}>
                <span className={s.rowName}>{t(k)}</span>
                <span className={s.status}>
                  <span className={FAILING.has(k) ? s.bad : s.idle}>
                    {FAILING.has(k) ? "FAILED" : "PASSED"}
                  </span>
                  <span className={s.ok}>✓</span>
                </span>
              </li>
            ))}
          </ul>
          <div className={s.trace}>
            <p className={s.traceErr}>E  {t("traceErr")}</p>
            <p>{t("traceAt1")}</p>
            <p>{t("traceAt2")}</p>
          </div>
          <span className={s.regress}>+ {t("regression")}</span>
        </div>

        <div className={s.codePanel}>
          <div className={s.codeHead}>{t("file")}</div>
          <div className={s.code}>
            <i className={s.scan} />
            <p className={s.ln}><em>1</em>{t("code1")}</p>
            <p className={s.ln}><em>2</em>{t("code2")}</p>
            <p className={`${s.ln} ${s.old}`}>
              <em>3</em>
              <span className={s.oldText}>{t("code3")}</span>
              <u className={s.strike} />
              <u className={s.frameBad} />
            </p>
            <p className={`${s.ln} ${s.fix}`}>
              <em>+</em>{t("code3fix")}
              <u className={s.frameOk} />
            </p>
            <p className={s.ln}><em>4</em>{t("code4")}</p>
            <p className={s.ln}><em>5</em>{t("code5")}</p>
          </div>
          <div className={s.bubble}>
            <span className={s.bubbleLabel}>{t("aiLabel")}</span>
            {t("aiText")}
          </div>
        </div>
      </div>

      <span className={s.example}>{t("example")}</span>
    </div>
  );
}
