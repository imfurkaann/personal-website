import { getTranslations } from "next-intl/server";
import { Field } from "@/components/ui/Field";
import { addExperience, deleteExperience } from "@/lib/admin/actions";
import type { Experience } from "@/content/profile";

export async function ExperienceAdmin({
  items,
}: {
  items: (Experience & { id: number })[];
}) {
  const t = await getTranslations("admin.experience");

  return (
    <section className="flex flex-col gap-6">
      <h2 className="font-display text-2xl">{t("heading")}</h2>

      {items.length === 0 ? (
        <p className="text-muted">{t("empty")}</p>
      ) : (
        <ul className="divide-y divide-rule border-y border-rule">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 py-3">
              <span>
                {item.role}, {item.company}
              </span>
              <form action={deleteExperience}>
                <input type="hidden" name="id" value={item.id} />
                <button type="submit" className="text-sm text-muted hover:text-accent">
                  {t("delete")}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={addExperience} className="grid gap-4 sm:grid-cols-2">
        <h3 className="font-display text-xl sm:col-span-2">{t("add")}</h3>
        <Field label={t("role")} name="role" required />
        <Field label={t("company")} name="company" required />
        <Field label={t("periodTr")} name="periodTr" required />
        <Field label={t("periodEn")} name="periodEn" required />
        <div className="sm:col-span-2">
          <Field label={t("highlightsTr")} name="highlightsTr" textarea rows={4} help={t("highlightsHelp")} />
        </div>
        <div className="sm:col-span-2">
          <Field label={t("highlightsEn")} name="highlightsEn" textarea rows={4} />
        </div>
        <Field label={t("sortOrder")} name="sortOrder" type="number" defaultValue={items.length + 1} />
        <button type="submit" className="w-fit self-end rounded-sm bg-accent px-4 py-2 text-accent-ink">
          {t("add")}
        </button>
      </form>
    </section>
  );
}
