import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { Tag } from "@/components/ui/Tag";
import { ArrowUpRight } from "@/components/ui/Icons";
import type { Project } from "@/content/projects";
import type { Locale } from "@/lib/i18n/routing";

// Ana sayfa: büyük, satır satır proje listesi.
export function ProjectRows({ projects, locale }: { projects: Project[]; locale: Locale }) {
  return (
    <ul className="border-b border-line">
      {projects.map((project) => (
        <li key={project.slug} className="border-t border-line">
          <Link
            href={`/projects/${project.slug}`}
            className="group grid gap-x-10 gap-y-4 py-8 md:grid-cols-12 md:py-10"
          >
            <h3 className="text-3xl tracking-tight transition-colors group-hover:text-accent md:col-span-5">
              {project.title[locale]}
            </h3>
            <div className="flex flex-col gap-4 md:col-span-6">
              <p className="text-muted">{project.description[locale]}</p>
              <ul className="flex flex-wrap gap-2">
                {project.tech.slice(0, 4).map((item) => (
                  <li key={item}>
                    <Tag>{item}</Tag>
                  </li>
                ))}
              </ul>
            </div>
            <ArrowUpRight
              className="hidden size-8 justify-self-end text-muted transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent md:block"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function initials(title: string) {
  return title
    .split(/[\s:]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
}

// Projeler sayfası: görselli ya da yazı tabanlı kapakla kartlar.
export function ProjectCards({ projects, locale }: { projects: Project[]; locale: Locale }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {projects.map((project) => (
        <li key={project.slug}>
          <Link
            href={`/projects/${project.slug}`}
            className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-accent"
          >
            {project.image ? (
              <Image
                src={project.image.src}
                alt={project.image.alt[locale]}
                width={1200}
                height={630}
                className="aspect-video w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="tile-pattern flex aspect-video items-end p-6 font-display text-7xl font-semibold tracking-tight text-accent"
              >
                {initials(project.title[locale])}
              </div>
            )}
            <div className="flex flex-1 flex-col gap-4 p-6">
              <h2 className="text-2xl tracking-tight transition-colors group-hover:text-accent">
                {project.title[locale]}
              </h2>
              <p className="text-muted">{project.description[locale]}</p>
              <ul className="mt-auto flex flex-wrap gap-2 pt-2">
                {project.tech.slice(0, 4).map((item) => (
                  <li key={item}>
                    <Tag>{item}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
