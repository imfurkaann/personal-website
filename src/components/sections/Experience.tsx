import { getTranslations } from "next-intl/server";
import { Road } from "@/components/experience/Road";
import { Timeline, type TimelineItem } from "@/components/experience/Timeline";
import s from "@/components/experience/Experience.module.css";

export async function Experience() {
  const t = await getTranslations("experience");
  // TODO: CloudSpark başlangıç tarihi ve ayrıntıları kullanıcıdan gelecek.
  const items = (t.raw("items") as TimelineItem[]).slice().reverse(); // eskiden yeniye
  return (
    <section id="experience" aria-labelledby="experience-title" className="section">
      <div className="wrap">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 id="experience-title" className="h-xl">{t("title")}</h2>
          <p className="max-w-xl text-muted">{t("lead")}</p>
        </div>
      </div>
      <div className={s.wide}>
        <Road items={items} popupLabel={t("popupLabel")} />
      </div>
      <div className={`wrap ${s.narrow}`}>
        <Timeline items={items} />
      </div>
    </section>
  );
}
