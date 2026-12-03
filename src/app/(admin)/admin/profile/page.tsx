import { getTranslations } from "next-intl/server";
import { AdminHeading } from "@/components/admin/Parts";
import { ProfileForm } from "@/components/admin/forms/ProfileForm";
import { getAdminProfile } from "@/lib/admin/data";

export default async function AdminProfilePage() {
  const [t, profile] = await Promise.all([getTranslations("admin.profile"), getAdminProfile()]);

  return (
    <>
      <AdminHeading title={t("title")} description={t("text")} />
      <ProfileForm profile={profile} />
    </>
  );
}
