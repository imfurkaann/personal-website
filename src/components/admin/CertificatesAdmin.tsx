import { getTranslations } from "next-intl/server";
import { Field } from "@/components/ui/Field";
import { addCertificate, deleteCertificate } from "@/lib/admin/actions";
import type { Certificate } from "@/content/profile";

export async function CertificatesAdmin({
  items,
}: {
  items: (Certificate & { id: number })[];
}) {
  const t = await getTranslations("admin.certificates");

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
                {item.name}, {item.issuer} ({item.year})
              </span>
              <form action={deleteCertificate}>
                <input type="hidden" name="id" value={item.id} />
                <button type="submit" className="text-sm text-muted hover:text-accent">
                  {t("delete")}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={addCertificate} className="grid gap-4 sm:grid-cols-2">
        <h3 className="font-display text-xl sm:col-span-2">{t("add")}</h3>
        <Field label={t("name")} name="name" required />
        <Field label={t("issuer")} name="issuer" required />
        <Field label={t("year")} name="year" required />
        <Field label={t("sortOrder")} name="sortOrder" type="number" defaultValue={items.length + 1} />
        <button type="submit" className="w-fit rounded-sm bg-accent px-4 py-2 text-accent-ink sm:col-span-2">
          {t("add")}
        </button>
      </form>
    </section>
  );
}
