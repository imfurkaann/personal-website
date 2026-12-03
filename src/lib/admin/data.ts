import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/content";

// Yönetici okumaları: oturumlu istemci kullanır, bu yüzden taslaklar da gelir.

export type ExperienceItem = {
  id: number;
  role: string;
  company: string;
  period_tr: string;
  period_en: string;
  highlights: { tr: string; en: string }[];
  sort_order: number;
};

export type PostItem = {
  slug: string;
  title_tr: string;
  title_en: string;
  excerpt_tr: string;
  excerpt_en: string;
  content_tr: string;
  content_en: string;
  cover_src: string | null;
  cover_alt_tr: string | null;
  cover_alt_en: string | null;
  published: boolean;
  published_at: string;
};

// `posts` tablosu henüz oluşturulmadıysa panel bunu açıkça söyler.
const missingTableCodes = new Set(["42P01", "PGRST205"]);

export async function getAdminProfile() {
  return getProfile();
}

export async function listExperience(): Promise<ExperienceItem[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("experience").select("*").order("sort_order").order("id");
  return (data ?? []) as ExperienceItem[];
}

export async function getExperienceItem(id: number): Promise<ExperienceItem | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("experience").select("*").eq("id", id).maybeSingle();
  return (data as ExperienceItem | null) ?? null;
}

export async function listPosts(): Promise<{ items: PostItem[]; tableMissing: boolean }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .order("published_at", { ascending: false });
  if (error) {
    return { items: [], tableMissing: missingTableCodes.has(error.code) };
  }
  return { items: data as PostItem[], tableMissing: false };
}

export async function getPostItem(slug: string): Promise<PostItem | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select("*").eq("slug", slug).maybeSingle();
  return (data as PostItem | null) ?? null;
}
