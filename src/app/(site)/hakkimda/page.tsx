import { getLocale, getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/ui/PageIntro";
import { Tag } from "@/components/ui/Tag";
import { TextLink } from "@/components/ui/TextLink";
import { getProfile } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata() {
  const t = await getTranslations("about");
  return buildMetadata({
    path: "/hakkimda",
    title: t("title"),
    description: t("metaDescription"),
  });
}

export default async function AboutPage() {
  const locale = (await getLocale()) as Locale;
  const [t, profile] = await Promise.all([getTranslations("about"), getProfile()]);

  return (
    <>
      <PageIntro title={t("title")} lede={profile.title[locale]} />
      <div className="wrap flex flex-col gap-10 pb-4">
        <p className="max-w-3xl rounded-card border border-line bg-paper/80 p-6 text-lede sm:p-8">
          {profile.summary[locale]}
        </p>

        <section aria-labelledby="skills-title" className="flex flex-col gap-4">
          <h2 id="skills-title" className="text-2xl tracking-tight">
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
          <TextLink href="/deneyim">{t("toExperience")}</TextLink>
          <TextLink href="/iletisim">{t("toContact")}</TextLink>
        </div>
      </div>
    </>
  );
}
