import { getTranslations } from "next-intl/server";
import { AdminHeading, EmptyState } from "@/components/admin/Parts";
import { PostForm } from "@/components/admin/forms/PostForm";
import { listPosts } from "@/lib/admin/data";

export default async function NewPostPage() {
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
