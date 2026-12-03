import { saveCertificate } from "@/lib/admin/actions";
import type { CertificateItem } from "@/lib/admin/data";
import { EntityForm } from "../EntityForm";
import { FormSection, TextField } from "../Fields";
import { getTranslations } from "next-intl/server";

export async function CertificateForm({
  item,
  nextOrder,
}: {
  item?: CertificateItem;
  nextOrder: number;
}) {
  const t = await getTranslations("admin.certificates");

  const initial = {
    name: item?.name ?? "",
    issuer: item?.issuer ?? "",
    year: item?.year ?? "",
    sortOrder: String(item?.sort_order ?? nextOrder),
  };

  return (
    <EntityForm
      entity="certificates"
      action={saveCertificate}
      initial={initial}
      hidden={item ? { id: String(item.id) } : undefined}
      backHref="/admin/certificates"
    >
      <FormSection title={t("sections.certificate")}>
        <TextField name="name" />
        <div className="grid gap-5 lg:grid-cols-2">
          <TextField name="issuer" />
          <TextField name="year" />
        </div>
        <TextField name="sortOrder" type="number" />
      </FormSection>
    </EntityForm>
  );
}
