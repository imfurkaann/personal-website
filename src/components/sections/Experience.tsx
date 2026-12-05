import { getTranslations } from "next-intl/server";
import { Timeline, type TimelineItem } from "@/components/experience/Timeline";

export async function Experience() {
  const t = await getTranslations("experience");
  // TODO: CloudSpark başlangıç tarihi ve ayrıntıları kullanıcıdan gelecek.
  return (
    <section id="experience" aria-labelledby="experience-title" className="section">
      <div className="wrap">
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 id="experience-title" className="h-xl">{t("title")}</h2>
          <p className="max-w-xl text-muted">{t("lead")}</p>
        </div>
        <Timeline items={t.raw("items") as TimelineItem[]} />
      </div>
    </section>
  );
}
