import { getTranslations } from "next-intl/server";
import { MoveMark } from "@/components/process/ProcessIcons";
import { ProcessTrack, type ProcessStep } from "@/components/process/ProcessTrack";
import { ResearchScene } from "@/components/process/scenes/ResearchScene";
import { CodeScene } from "@/components/process/scenes/CodeScene";
import { BugScene } from "@/components/process/scenes/BugScene";
import { DeployScene } from "@/components/process/scenes/DeployScene";
import s from "@/components/process/Process.module.css";

export async function Process() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as ProcessStep[];

  const heading = (
    <header className={s.head}>
      <p className="label">{t("label")}</p>
      <h2 id="process-title" className={s.title}>
        <span className={s.mark}>
          <MoveMark className={s.markIcon} />
        </span>
        <span className={s.muted}>{t("titleMuted")}</span> <span>{t("titleInk")}</span>
      </h2>
    </header>
  );

  return (
    <section id="process" aria-labelledby="process-title" className={s.section}>
      <ProcessTrack
        heading={heading}
        steps={steps}
        scenes={[<ResearchScene key="research" />, <CodeScene key="code" />, <BugScene key="bug" />, <DeployScene key="deploy" />]}
        stageTitle={t("stage")}
        stepsLabel={t("stepsAria")}
        toolsTitle={t("toolsTitle")}
      />
    </section>
  );
}
