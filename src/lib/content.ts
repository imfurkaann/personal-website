import { supabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";
import {
  profile as fallback,
  type Certificate,
  type Experience,
  type Localized,
} from "@/content/profile";
import { projects as fallbackProjects, type Project } from "@/content/projects";
import { samplePosts, type Post } from "@/content/posts";

// Veritabanı yoksa (yerel geliştirme, ilk kurulum) repodaki içerik kullanılır.

export type Link = { label: string; href: string };

export type ProfileInfo = {
  name: string;
  title: Localized;
  intro: Localized;
  summary: Localized;
  email: string;
  socials: Link[];
  skills: string[];
};

const fallbackInfo: ProfileInfo = {
  name: fallback.name,
  title: fallback.title,
  intro: fallback.intro,
  summary: fallback.summary,
  email: fallback.email,
  socials: fallback.socials,
  skills: fallback.skills,
};

type ProfileRow = {
  name: string;
  title_tr: string;
  title_en: string;
  intro_tr: string;
  intro_en: string;
  summary_tr: string;
  summary_en: string;
  email: string;
  socials: Link[];
  skills: string[];
};

type ExperienceRow = {
  role: string;
  company: string;
  period_tr: string;
  period_en: string;
  highlights: Localized[];
};

type CertificateRow = { name: string; issuer: string; year: string };

type ProjectRow = {
  slug: string;
  title_tr: string;
  title_en: string;
  description_tr: string;
  description_en: string;
  tech: string[];
  links: Link[];
  featured: boolean;
  image_src: string | null;
  image_alt_tr: string | null;
  image_alt_en: string | null;
};

async function query<T>(table: string, order: string[]): Promise<T[] | null> {
  if (!supabaseConfigured) return null;
  const supabase = createPublicClient();
  let q = supabase.from(table).select("*");
  for (const column of order) q = q.order(column, { ascending: true });
  const { data, error } = await q;
  if (error) {
    console.error(`[content] ${table}:`, error.message);
    return null;
  }
  return data as T[];
}

export async function getProfile(): Promise<ProfileInfo> {
  if (!supabaseConfigured) return fallbackInfo;
  const rows = await query<ProfileRow>("profile", ["id"]);
  const row = rows?.[0];
  if (!row) return fallbackInfo;
  return {
    name: row.name,
    title: { tr: row.title_tr, en: row.title_en },
    intro: { tr: row.intro_tr, en: row.intro_en },
    summary: { tr: row.summary_tr, en: row.summary_en },
    email: row.email,
    socials: row.socials,
    skills: row.skills,
  };
}

export async function getExperience(): Promise<Experience[]> {
  if (!supabaseConfigured) return fallback.experience;
  const rows = await query<ExperienceRow>("experience", ["sort_order", "id"]);
  if (!rows) return fallback.experience;
  return rows.map((r) => ({
    role: r.role,
    company: r.company,
    period: { tr: r.period_tr, en: r.period_en },
    highlights: r.highlights,
  }));
}

export async function getCertificates(): Promise<Certificate[]> {
  if (!supabaseConfigured) return fallback.certificates;
  const rows = await query<CertificateRow>("certificates", ["sort_order", "id"]);
  if (!rows) return fallback.certificates;
  return rows.map((r) => ({ name: r.name, issuer: r.issuer, year: r.year }));
}

function toProject(r: ProjectRow): Project {
  return {
    slug: r.slug,
    title: { tr: r.title_tr, en: r.title_en },
    description: { tr: r.description_tr, en: r.description_en },
    tech: r.tech,
    featured: r.featured,
    links: r.links,
    image: r.image_src
      ? {
          src: r.image_src,
          alt: { tr: r.image_alt_tr ?? "", en: r.image_alt_en ?? "" },
        }
      : undefined,
  };
}

export async function getProjects(): Promise<Project[]> {
  if (!supabaseConfigured) return fallbackProjects;
  const rows = await query<ProjectRow>("projects", ["sort_order", "slug"]);
  if (!rows) return fallbackProjects;
  return rows.map(toProject);
}

export async function getProjectBySlug(slug: string): Promise<Project | undefined> {
  const projects = await getProjects();
  return projects.find((p) => p.slug === slug);
}

export type PostRow = {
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

export function toPost(r: PostRow): Post {
  return {
    slug: r.slug,
    title: { tr: r.title_tr, en: r.title_en },
    excerpt: { tr: r.excerpt_tr, en: r.excerpt_en },
    content: { tr: r.content_tr, en: r.content_en },
    cover: r.cover_src
      ? {
          src: r.cover_src,
          alt: { tr: r.cover_alt_tr ?? "", en: r.cover_alt_en ?? "" },
        }
      : undefined,
    published: r.published,
    publishedAt: r.published_at,
  };
}

// Yayımlanmış yazılar, yeniden eskiye. `posts` tablosu henüz yoksa canlıda boş liste,
// geliştirmede yer tutucu yazı döner.
export async function getPosts(): Promise<Post[]> {
  if (!supabaseConfigured) return samplePosts;
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) {
    console.error("[content] posts:", error.message);
    return process.env.NODE_ENV === "production" ? [] : samplePosts;
  }
  return (data as PostRow[]).map(toPost);
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug);
}
