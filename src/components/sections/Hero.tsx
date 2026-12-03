import type { CSSProperties } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ArrowUpRight } from "@/components/ui/Icons";
import { getCertificates, getExperience, getPosts, getProfile, getProjects } from "@/lib/content";
import type { Locale } from "@/lib/i18n/routing";

const delay = (seconds: number) => ({ "--delay": `${seconds}s` }) as CSSProperties;

// Açılış: ziyaretçinin sorusu, kısa cevap ve cevabın dayandığı sayfalar.
export async function Hero() {
  const [t, locale, profile, projects, experience, certificates, posts] = await Promise.all([
    getTranslations("hero"),
    getLocale() as Promise<Locale>,
    getProfile(),
    getProjects(),
    getExperience(),
    getCertificates(),
    getPosts(),
  ]);

  const sources = [
    { href: "/projects", label: t("sources.projects", { count: projects.length }) },
    { href: "/experience", label: t("sources.experience", { count: experience.length }) },
    { href: "/certificates", label: t("sources.certificates", { count: certificates.length }) },
    ...(posts.length > 0
      ? [{ href: "/blog", label: t("sources.posts", { count: posts.length }) }]
      : []),
    { href: "/about", label: t("sources.about") },
  ];

  return (
    <section
      aria-labelledby="hero-title"
      className="wrap grid gap-x-12 gap-y-10 pt-16 pb-section sm:pt-24 lg:grid-cols-12"
    >
      <div className="lg:col-span-7 lg:self-end">
        <p className="mb-5 text-lede font-medium text-accent">{profile.title[locale]}</p>
        <h1 id="hero-title" className="text-display">
          {profile.name}
        </h1>
      </div>

      <div className="rounded-card border border-line bg-surface p-6 sm:p-8 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
        <p className="reveal flex items-start gap-3 font-display text-xl font-medium" style={delay(0.2)}>
          <span
            aria-hidden="true"
            className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-base text-accent-ink"
          >
            ?
          </span>
          {t("question", { name: profile.name })}
        </p>

        <p className="reveal mt-6 text-lede" style={delay(0.7)}>
          {profile.intro[locale]}
        </p>

        <div className="reveal mt-8 border-t border-line pt-6" style={delay(1.1)}>
          <p className="mb-3 text-sm text-muted">{t("sourcesLabel")}</p>
          <ul className="flex flex-wrap gap-2">
            {sources.map((source, i) => (
              <li key={source.href} className="reveal" style={delay(1.2 + i * 0.08)}>
                <Link
                  href={source.href}
                  className="group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-4 text-base hover:border-accent hover:text-accent"
                >
                  {source.label}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 lg:col-span-7 lg:self-start">
        <ButtonLink href="/projects">{t("ctaProjects")}</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">
          {t("ctaContact")}
        </ButtonLink>
      </div>
    </section>
  );
}
