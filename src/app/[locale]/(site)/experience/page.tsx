import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { ExperienceTimeline } from "@/components/sections/ExperienceTimeline";
import { getExperience } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "experience" });
  return buildMetadata({
    locale: locale as Locale,
    path: "/experience",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function ExperiencePage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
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
