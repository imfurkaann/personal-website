import { getTranslations, setRequestLocale } from "next-intl/server";
import { Tag } from "@/components/ui/Tag";
import { profile } from "@/content/profile";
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
  const t = await getTranslations("about");

  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-display text-5xl">{t("title")}</h1>
      <p className="max-w-[60ch] text-lg">{profile.summary[locale]}</p>
      <section aria-labelledby="skills-heading" className="flex flex-col gap-3">
        <h2 id="skills-heading" className="font-display text-2xl">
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
    </div>
  );
}
