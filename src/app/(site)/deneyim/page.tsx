import { getLocale, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { ExperienceTimeline } from "@/components/sections/ExperienceTimeline";
import { getExperience } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata() {
  const t = await getTranslations("experience");
  return buildMetadata({
    path: "/deneyim",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function ExperiencePage() {
  const locale = (await getLocale()) as Locale;
  const [t, items] = await Promise.all([getTranslations("experience"), getExperience()]);

  return (
    <>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="wrap">
        {items.length === 0 ? (
          <p className="text-muted">{t("empty")}</p>
        ) : (
          <ExperienceTimeline items={items} locale={locale} />
        )}
      </div>
    </>
  );
}
