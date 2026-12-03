import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { Tag } from "@/components/ui/Tag";
import { TextLink } from "@/components/ui/TextLink";
import { getProfile } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  return buildMetadata({
    locale: locale as Locale,
    path: "/about",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function AboutPage({ params }: Props) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const [t, profile] = await Promise.all([getTranslations("about"), getProfile()]);

  return (
    <>
      <PageIntro title={t("title")} lede={profile.title[locale]} />
      <div className="wrap flex flex-col gap-16">
        <p className="max-w-3xl text-lede">{profile.summary[locale]}</p>

        <section aria-labelledby="skills-title" className="flex flex-col gap-6">
          <h2 id="skills-title" className="text-3xl tracking-tight">
            {t("skills")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <li key={skill}>
                <Tag>{skill}</Tag>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-wrap gap-x-10 gap-y-4">
          <TextLink href="/experience">{t("toExperience")}</TextLink>
          <TextLink href="/projects">{t("toProjects")}</TextLink>
        </div>
      </div>
    </>
  );
}
