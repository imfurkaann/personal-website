import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { CertificateForm } from "@/components/admin/forms/CertificateForm";
import { deleteCertificate } from "@/lib/admin/actions";
import { getCertificateItem } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string; id: string }> };

export default async function EditCertificatePage({ params }: Props) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!/^\d+$/.test(id)) notFound();
  const [t, item] = await Promise.all([
    getTranslations("admin.certificates"),
    getCertificateItem(Number(id)),
  ]);
  if (!item) notFound();

  return (
    <>
      <AdminHeading
        title={item.name}
        description={item.issuer}
        action={
          <DeleteButton
            action={deleteCertificate}
            field="id"
            value={String(item.id)}
            confirm={t("deleteConfirm", { name: item.name })}
          />
        }
      />
      <CertificateForm item={item} nextOrder={item.sort_order} />
    </>
  );
}
