import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectGrid } from "@/components/sections/ProjectGrid";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "projects" });
  return buildMetadata({
    locale: locale as Locale,
    path: "/projects",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function ProjectsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("projects");

  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-display text-5xl">{t("title")}</h1>
      <ProjectGrid />
    </div>
  );
}
