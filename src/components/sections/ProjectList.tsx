import Image from "next/image";
import { Link } from "@/lib/i18n/navigation";
import { Tag } from "@/components/ui/Tag";
import type { Project } from "@/content/projects";
import type { Locale } from "@/lib/i18n/routing";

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
                className="tile-pattern flex aspect-video items-end p-6 font-display text-7xl font-semibold tracking-tight text-accent-strong"
              >
                {initials(project.title[locale])}
              </div>
            )}
            <div className="flex flex-1 flex-col gap-4 p-6">
              <h2 className="text-2xl tracking-tight transition-colors group-hover:text-accent-strong">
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
