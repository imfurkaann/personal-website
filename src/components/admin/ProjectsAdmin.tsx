import { getTranslations } from "next-intl/server";
import { Field } from "@/components/ui/Field";
import { deleteProject, saveProject } from "@/lib/admin/actions";
import type { Project } from "@/content/projects";

export async function ProjectsAdmin({
  projects,
  editing,
}: {
  projects: Project[];
  editing?: Project;
}) {
  const t = await getTranslations("admin.projects");
  const links = editing?.links.map((l) => `${l.label}|${l.href}`).join("\n") ?? "";

  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-display text-2xl">{t("heading")}</h2>

      {projects.length === 0 ? (
        <p className="text-muted">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {projects.map((project) => (
            <li key={project.slug} className="flex items-center justify-between gap-4 py-3">
              <span>{project.title.tr}</span>
              <span className="flex gap-4 text-sm">
                <a href={`?edit=${project.slug}`} className="underline underline-offset-4 hover:text-accent">
                  {t("edit")}
                </a>
                <form action={deleteProject}>
                  <input type="hidden" name="slug" value={project.slug} />
                  <button type="submit" className="text-muted hover:text-accent">
                    {t("delete")}
                  </button>
                </form>
              </span>
            </li>
          ))}
        </ul>
      )}

      <form action={saveProject} className="grid gap-4 sm:grid-cols-2">
        <h3 className="font-display text-xl sm:col-span-2">
          {editing ? `${t("editing")}: ${editing.slug}` : t("new")}
        </h3>
        {editing ? (
          <input type="hidden" name="slug" value={editing.slug} />
        ) : (
          <div className="sm:col-span-2">
            <Field label={t("slug")} name="slug" required help={t("slugHelp")} />
          </div>
        )}
        <Field label={t("titleTr")} name="titleTr" defaultValue={editing?.title.tr} required />
        <Field label={t("titleEn")} name="titleEn" defaultValue={editing?.title.en} required />
        <div className="sm:col-span-2">
          <Field label={t("descriptionTr")} name="descriptionTr" defaultValue={editing?.description.tr} textarea required />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("descriptionEn")} name="descriptionEn" defaultValue={editing?.description.en} textarea required />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("tech")} name="tech" defaultValue={editing?.tech.join(", ")} help={t("techHelp")} />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("links")} name="links" defaultValue={links} textarea help={t("linksHelp")} />
        </div>
        <label className="flex items-center gap-2 sm:col-span-2">
          <input type="checkbox" name="featured" defaultChecked={editing?.featured} />
          <span>{t("featured")}</span>
        </label>
        <button type="submit" className="w-fit rounded-sm bg-accent px-4 py-2 text-accent-ink sm:col-span-2">
          {t("save")}
        </button>
      </form>
    </section>
  );
}
