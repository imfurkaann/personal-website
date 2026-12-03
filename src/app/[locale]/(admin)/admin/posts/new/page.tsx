import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading, EmptyState } from "@/components/admin/Parts";
import { PostForm } from "@/components/admin/forms/PostForm";
import { listPosts } from "@/lib/admin/data";

type Props = { params: Promise<{ locale: string }> };

export default async function NewPostPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, posts] = await Promise.all([getTranslations("admin.posts"), listPosts()]);

  return (
    <>
      <AdminHeading title={t("new")} />
      {posts.tableMissing ? (
        <EmptyState title={t("missing.title")} text={t("missing.text")} />
      ) : (
        <PostForm />
      )}
    </>
  );
}
