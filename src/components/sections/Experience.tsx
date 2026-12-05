import { getTranslations } from "next-intl/server";
import { Timeline, type TimelineItem } from "@/components/experience/Timeline";

export async function Experience() {
  const t = await getTranslations("experience");
  // TODO: CloudSpark başlangıç tarihi ve ayrıntıları kullanıcıdan gelecek.
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <h2 className="h-xl">{t("title")}</h2>
        <p className="mt-4 max-w-xl text-muted">{t("lead")}</p>
        <Timeline items={t.raw("items") as TimelineItem[]} />
      </div>
    </section>
  );
}
