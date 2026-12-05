import { getTranslations } from "next-intl/server";
import s from "./DeployScene.module.css";

export async function DeployScene() {
  const t = await getTranslations("processDeploy");
  const checks = [
    { label: t("check1"), detail: "" },
    { label: t("check2"), detail: t("check2Detail") },
    { label: t("check3"), detail: "" },
    { label: t("check4"), detail: "" },
  ];
  const steps = [t("step1"), t("step2"), t("step3"), t("step4"), t("step5")];

  return (
    <div className={s.scene} data-scene="deploy" aria-hidden="true">
      <span className={s.sample}>{t("sample")}</span>

      <div className={s.card}>
        <p className={s.meta}>{t("meta")}</p>
        <p className={s.title}>{t("title")}</p>
        <p className={s.branch}>{t("branch")}</p>
        <ul className={s.checks}>
          {checks.map((c, i) => (
            <li key={i} className={s.check} style={{ "--i": i } as React.CSSProperties}>
              <span className={s.tick} />
              <span className={s.checkLabel}>{c.label}</span>
              {c.detail && <span className={s.checkDetail}>{c.detail}</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className={s.action}>
        <span className={s.button}>{t("merge")}</span>
        <span className={s.badge}>{t("live")} ✓</span>
      </div>

      <div className={s.pipe}>
        <span className={s.rail} />
        <span className={s.puck} />
        {steps.map((label, i) => (
          <div key={i} className={s.node} style={{ "--n": i } as React.CSSProperties}>
            <span className={s.dot} />
            <span className={s.nodeLabel}>{label}</span>
            {i === 4 && <span className={s.ring} />}
          </div>
        ))}
      </div>
    </div>
  );
}
