import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { ProjectRows } from "@/components/sections/ProjectList";
import { PostList } from "@/components/sections/PostList";
import { ContactBlock } from "@/components/sections/ContactBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TextLink } from "@/components/ui/TextLink";
import { getExperience, getPosts, getProfile, getProjects } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { profile as siteProfile } from "@/content/profile";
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
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const [t, profile, projects, experience, posts] = await Promise.all([
    getTranslations("home"),
    getProfile(),
    getProjects(),
    getExperience(),
    getPosts(),
  ]);

  const featured = projects.filter((p) => p.featured);
  const shown = (featured.length > 0 ? featured : projects).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title[locale],
    url: siteProfile.siteUrl,
    email: profile.email,
    sameAs: profile.socials.map((s) => s.href),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />

      <section aria-labelledby="featured-title" className="wrap flex flex-col gap-10 pb-section">
        <SectionHeading
          id="featured-title"
          action={<TextLink href="/projects">{t("allProjects")}</TextLink>}
        >
          {t("featured")}
        </SectionHeading>
        <ProjectRows projects={shown} locale={locale} />
      </section>

      <section aria-labelledby="path-title" className="wrap flex flex-col gap-10 pb-section">
        <SectionHeading
          id="path-title"
          action={<TextLink href="/experience">{t("fullPath")}</TextLink>}
        >
          {t("path")}
        </SectionHeading>
        <ul className="border-b border-line">
          {experience.slice(0, 3).map((job) => (
            <li
              key={`${job.company}-${job.role}`}
              className="grid gap-x-10 gap-y-1 border-t border-line py-6 md:grid-cols-12"
            >
              <p className="text-muted md:col-span-4">{job.period[locale]}</p>
              <p className="font-display text-2xl tracking-tight md:col-span-4">{job.company}</p>
              <p className="text-muted md:col-span-4">{job.role}</p>
            </li>
          ))}
        </ul>
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="posts-title" className="wrap flex flex-col gap-10 pb-section">
          <SectionHeading
            id="posts-title"
            action={<TextLink href="/blog">{t("allPosts")}</TextLink>}
          >
            {t("latestPosts")}
          </SectionHeading>
          <PostList posts={posts.slice(0, 3)} locale={locale} />
        </section>
      )}

      <ContactBlock />
    </>
  );
}
