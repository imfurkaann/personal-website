import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Tag } from "@/components/ui/Tag";
import { ArrowLeft } from "@/components/ui/Icons";
import { getProjectBySlug, getProjects } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};

  return buildMetadata({
    locale: locale as Locale,
    path: `/projects/${slug}`,
    title: project.title[locale as Locale],
    description: project.description[locale as Locale],
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("projectDetail");

  return (
    <article className="wrap pt-12 sm:pt-16">
      <Link
        href="/projects"
        className="mb-10 inline-flex items-center gap-2 py-2 text-muted hover:text-accent-strong"
      >
        <ArrowLeft className="size-5" />
        {t("back")}
      </Link>

      <header className="flex flex-col gap-6">
        <h1 className="text-display max-w-5xl">{project.title[locale]}</h1>
        <p className="max-w-3xl text-lede text-muted">{project.description[locale]}</p>
        {project.links.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2">
            {project.links.map((link, i) => (
              <ButtonLink
                key={link.href}
                href={link.href}
                variant={i === 0 ? "primary" : "secondary"}
              >
                {link.label}
              </ButtonLink>
            ))}
          </div>
        )}
      </header>

      {project.image && (
        <Image
          src={project.image.src}
          alt={project.image.alt[locale]}
          width={1600}
          height={840}
          priority
          className="mt-12 h-auto w-full rounded-card border border-line"
        />
      )}

      <section aria-labelledby="tech-heading" className="mt-16 flex flex-col gap-4 pb-section">
        <h2 id="tech-heading" className="text-3xl tracking-tight">
          {t("tech")}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {project.tech.map((item) => (
            <li key={item}>
              <Tag>{item}</Tag>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
