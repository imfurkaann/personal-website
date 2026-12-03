import { getLocale, getTranslations } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { ExperienceTimeline } from "@/components/sections/ExperienceTimeline";
import { PostList } from "@/components/sections/PostList";
import { ContactSection } from "@/components/sections/ContactSection";
import { Section } from "@/components/ui/Section";
import { Tag } from "@/components/ui/Tag";
import { HomeScroll } from "@/components/ui/HomeScroll";
import { getExperience, getPosts, getProfile } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { profile as siteProfile } from "@/content/profile";
import type { Locale } from "@/lib/i18n/routing";

export async function generateMetadata() {
  const t = await getTranslations("home");
  return buildMetadata({
    path: "",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function HomePage() {
  const locale = (await getLocale()) as Locale;
  const [profile, experience, posts, about, exp, blog] = await Promise.all([
    getProfile(),
    getExperience(),
    getPosts(),
    getTranslations("about"),
    getTranslations("experience"),
    getTranslations("blog"),
  ]);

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
      <HomeScroll />
      <Hero />

      <Section id="hakkimda" title={about("title")} lede={profile.title[locale]}>
        <p className="max-w-3xl rounded-card border border-line bg-paper/80 p-6 text-lede sm:p-8">
          {profile.summary[locale]}
        </p>
        <div className="flex flex-col gap-4">
          <h3 className="text-2xl tracking-tight">{about("skills")}</h3>
          <ul className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <li key={skill}>
                <Tag>{skill}</Tag>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="deneyim" title={exp("title")} lede={exp("lede")}>
        {experience.length === 0 ? (
          <p className="text-muted">{exp("empty")}</p>
        ) : (
          <ExperienceTimeline items={experience} locale={locale} />
        )}
      </Section>

      <Section id="blog" title={blog("title")} lede={blog("lede")}>
        {posts.length === 0 ? (
          <p className="text-muted">{blog("empty")}</p>
        ) : (
          <PostList posts={posts} locale={locale} />
        )}
      </Section>

      <ContactSection profile={profile} />
    </>
  );
}
