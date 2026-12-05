import { getTranslations } from "next-intl/server";
import { AboutScrub } from "@/components/about/AboutScrub";
import { AboutStats } from "@/components/about/AboutStats";

export async function About() {
  const t = await getTranslations("about");
  const sentences = t.raw("sentences") as string[];
  return (
    <section id="about" className="section">
      <div className="wrap">
        <h2 className="label">{t("label")}</h2>
        <AboutScrub sentences={sentences} />
        <AboutStats
          items={[
            { ...(t.raw("stats.solutions") as StatItem), dots: true },
            t.raw("stats.data") as StatItem,
            t.raw("stats.forecast") as StatItem,
          ]}
        />
      </div>
    </section>
  );
}

type StatItem = { value: string; label: string; note?: string };
