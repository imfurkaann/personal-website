import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { Tag } from "@/components/ui/Tag";
import { getProjects } from "@/lib/content";
import type { Locale } from "@/lib/i18n/routing";

export async function ProjectGrid({
  featuredOnly = false,
}: {
  featuredOnly?: boolean;
}) {
  const t = await getTranslations("projects");
  const locale = (await getLocale()) as Locale;
  const all = await getProjects();
  const items = featuredOnly ? all.filter((p) => p.featured) : all;

  if (items.length === 0) {
    return <p className="text-muted">{t("empty")}</p>;
  }

  return (
    <ul className="divide-y divide-rule border-y border-rule">
      {items.map((project) => (
        <li key={project.slug} className="flex flex-col gap-3 py-6">
          <Link
            href={`/projects/${project.slug}`}
            className="font-display text-2xl hover:text-accent"
          >
            {project.title[locale]}
          </Link>
          <p className="text-muted">{project.description[locale]}</p>
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((item) => (
              <li key={item}>
                <Tag>{item}</Tag>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
