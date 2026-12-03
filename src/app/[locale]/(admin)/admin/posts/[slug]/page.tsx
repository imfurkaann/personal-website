import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminHeading, Notice, Pill } from "@/components/admin/Parts";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PostForm } from "@/components/admin/forms/PostForm";
import { deletePost } from "@/lib/admin/actions";
import { getPostItem } from "@/lib/admin/data";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ created?: string }>;
};

export default async function EditPostPage({ params, searchParams }: Props) {
  const { locale, slug } = await params;
  const { created } = await searchParams;
  setRequestLocale(locale);
  const [t, c, item] = await Promise.all([
    getTranslations("admin.posts"),
    getTranslations("admin.common"),
    getPostItem(slug),
  ]);
  if (!item) notFound();
  const title = locale === "en" ? item.title_en : item.title_tr;

  return (
    <>
      <AdminHeading
        title={title}
        description={`/${item.slug}`}
        action={
          <div className="flex items-center gap-3">
            <Pill tone={item.published ? "accent" : "neutral"}>
              {item.published ? t("published") : t("draft")}
            </Pill>
            <DeleteButton
              action={deletePost}
              field="slug"
              value={item.slug}
              confirm={t("deleteConfirm", { name: title })}
            />
          </div>
        }
      />
      {created && <Notice>{c("created")}</Notice>}
      <PostForm item={item} />
    </>
  );
}
