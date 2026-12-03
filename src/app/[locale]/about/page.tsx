import { getTranslations, setRequestLocale } from "next-intl/server";
import { Tag } from "@/components/ui/Tag";
import { getCertificates, getExperience, getProfile } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";
import type { Localized } from "@/content/profile";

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
  const profile = await getProfile();
  const experience = await getExperience();
  const certificates = await getCertificates();

  return (
    <div className="flex flex-col gap-12">
      <h1 className="font-display text-5xl">{t("title")}</h1>
      <p className="max-w-[60ch] text-lg">{profile.summary[locale]}</p>

      <section aria-labelledby="experience-heading" className="flex flex-col gap-6">
        <h2 id="experience-heading" className="font-display text-2xl">
          {t("experience")}
        </h2>
        <ul className="flex flex-col gap-8">
          {experience.map((job) => (
            <li key={`${job.company}-${job.role}`} className="flex flex-col gap-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="font-display text-xl">
                  {job.role}, {job.company}
                </h3>
                <p className="text-sm text-muted">{job.period[locale]}</p>
              </div>
              {job.highlights.length > 0 && (
                <ul className="flex list-disc flex-col gap-2 pl-5 text-muted">
                  {job.highlights.map((highlight: Localized) => (
                    <li key={highlight.en}>{highlight[locale]}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="certificates-heading" className="flex flex-col gap-3">
        <h2 id="certificates-heading" className="font-display text-2xl">
          {t("certificates")}
        </h2>
        {certificates.length === 0 ? (
          <p className="text-muted">{t("noCertificates")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {certificates.map((certificate) => (
              <li key={`${certificate.issuer}-${certificate.name}`}>
                {certificate.name}, {certificate.issuer} ({certificate.year})
              </li>
            ))}
          </ul>
        )}
      </section>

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
