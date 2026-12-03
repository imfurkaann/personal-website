import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { Tag } from "@/components/ui/Tag";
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
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <h1 className="font-display text-5xl leading-tight">
          {project.title[locale]}
        </h1>
        <p className="text-lg text-muted">{project.description[locale]}</p>
      </header>

      {project.image && (
        <Image
          src={project.image.src}
          alt={project.image.alt[locale]}
          width={1200}
          height={630}
          className="h-auto w-full"
        />
      )}

      <section aria-labelledby="tech-heading" className="flex flex-col gap-3">
        <h2 id="tech-heading" className="font-display text-2xl">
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

      {project.links.length > 0 && (
        <section aria-labelledby="links-heading" className="flex flex-col gap-3">
          <h2 id="links-heading" className="font-display text-2xl">
            {t("links")}
          </h2>
          <ul className="flex flex-col gap-2">
            {project.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Link href="/projects" className="text-muted hover:text-accent">
        {t("back")}
      </Link>
    </article>
  );
}
