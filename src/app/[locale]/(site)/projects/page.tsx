import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProjectCards } from "@/components/sections/ProjectList";
import { getProjects } from "@/lib/content";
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
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const [t, projects] = await Promise.all([getTranslations("projects"), getProjects()]);

  return (
    <>
      <PageIntro title={t("title")} lede={t("lede")} />
      <div className="wrap">
        {projects.length === 0 ? (
          <p className="text-muted">{t("empty")}</p>
        ) : (
          <ProjectCards projects={projects} locale={locale} />
        )}
      </div>
    </>
  );
}
