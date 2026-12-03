import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { CertificateForm } from "@/components/admin/forms/CertificateForm";
import { listCertificates } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string }> };

export default async function NewCertificatePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, items] = await Promise.all([getTranslations("admin.certificates"), listCertificates()]);

  return (
    <>
      <AdminHeading title={t("new")} />
      <CertificateForm nextOrder={items.length + 1} />
    </>
  );
}
