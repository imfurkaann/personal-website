import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { ProjectGrid } from "@/components/sections/ProjectGrid";
import { Contact } from "@/components/sections/Contact";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home" });
  return buildMetadata({
    locale: locale as Locale,
    path: "",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");

  return (
    <div className="flex flex-col gap-20">
      <Hero />
      <section aria-labelledby="projects-heading" className="flex flex-col gap-8">
        <h2 id="projects-heading" className="font-display text-3xl">
          {t("projects")}
        </h2>
        <ProjectGrid featuredOnly />
      </section>
      <Contact />
    </div>
  );
}
