import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { ProfileForm } from "@/components/admin/forms/ProfileForm";
import { getAdminProfile } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminProfilePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, profile] = await Promise.all([getTranslations("admin.profile"), getAdminProfile()]);

  return (
    <>
      <AdminHeading title={t("title")} description={t("text")} />
      <ProfileForm profile={profile} />
    </>
  );
}
