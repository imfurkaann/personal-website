"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/lib/i18n/navigation";
import { routing, type Locale } from "@/lib/i18n/routing";
import { adminEmail } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "./state";

type Errors = Record<string, string>;

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function adminClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !adminEmail || user.email !== adminEmail) return null;
  return supabase;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function localeOf(formData: FormData): Locale {
  const value = text(formData, "locale");
  return (routing.locales as readonly string[]).includes(value)
    ? (value as Locale)
    : routing.defaultLocale;
}

function submitted(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) values[key] = value;
  }
  return values;
}

function invalid(formData: FormData, errors: Errors): FormState {
  return { status: "error", message: "fixErrors", errors, values: submitted(formData) };
}

function failed(formData: FormData, message: string): FormState {
  return { status: "error", message, errors: {}, values: submitted(formData) };
}

function saved(formData: FormData): FormState {
  return { status: "saved", errors: {}, values: submitted(formData) };
}

function required(errors: Errors, formData: FormData, ...keys: string[]) {
  for (const key of keys) if (!text(formData, key)) errors[key] = "required";
}

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function list(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

// "etiket|https://..." satırlarını ayrıştırır; biçim hatalıysa null döner.
function parseLinks(value: string): { label: string; href: string }[] | null {
  const result: { label: string; href: string }[] = [];
  for (const line of lines(value)) {
    const [label = "", ...rest] = line.split("|");
    const href = rest.join("|").trim();
    if (!label.trim() || !/^https?:\/\/\S+$/.test(href)) return null;
    result.push({ label: label.trim(), href });
  }
  return result;
}

function checkImage(errors: Errors, formData: FormData, srcKey: string, altKeys: string[]) {
  const src = text(formData, srcKey);
  if (!src) return;
  if (!/^(https:\/\/\S+|\/\S+)$/.test(src)) errors[srcKey] = "url";
  for (const key of altKeys) if (!text(formData, key)) errors[key] = "altRequired";
}

function integer(errors: Errors, formData: FormData, key: string): number {
  const raw = text(formData, key);
  if (!raw) return 0;
  if (!/^-?\d+$/.test(raw)) {
    errors[key] = "number";
    return 0;
  }
  return Number(raw);
}

function refresh() {
  revalidatePath("/", "layout");
}

const UNIQUE_VIOLATION = "23505";

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const errors: Errors = {};
  required(
    errors,
    formData,
    "name",
    "titleTr",
    "titleEn",
    "introTr",
    "introEn",
    "summaryTr",
    "summaryEn",
    "email",
  );
  if (!errors.email && !emailPattern.test(text(formData, "email"))) errors.email = "email";
  const socials = parseLinks(text(formData, "socials"));
  if (!socials) errors.socials = "linkFormat";
  if (Object.keys(errors).length > 0 || !socials) return invalid(formData, errors);

  const supabase = await adminClient();
  if (!supabase) return failed(formData, "unauthorized");

  const { error } = await supabase.from("profile").upsert({
    id: 1,
    name: text(formData, "name"),
    title_tr: text(formData, "titleTr"),
    title_en: text(formData, "titleEn"),
    intro_tr: text(formData, "introTr"),
    intro_en: text(formData, "introEn"),
    summary_tr: text(formData, "summaryTr"),
    summary_en: text(formData, "summaryEn"),
    email: text(formData, "email"),
    socials,
    skills: list(text(formData, "skills")),
  });
  if (error) {
    console.error("[admin] profile:", error.message);
    return failed(formData, "saveFailed");
  }
  refresh();
  return saved(formData);
}

export async function saveExperience(_prev: FormState, formData: FormData): Promise<FormState> {
  const errors: Errors = {};
  required(errors, formData, "role", "company", "periodTr", "periodEn");
  const sortOrder = integer(errors, formData, "sortOrder");
  const tr = lines(text(formData, "highlightsTr"));
  const en = lines(text(formData, "highlightsEn"));
  if (tr.length !== en.length) errors.highlightsEn = "linesMismatch";
  if (Object.keys(errors).length > 0) return invalid(formData, errors);

  const supabase = await adminClient();
  if (!supabase) return failed(formData, "unauthorized");

  const row = {
    role: text(formData, "role"),
    company: text(formData, "company"),
    period_tr: text(formData, "periodTr"),
    period_en: text(formData, "periodEn"),
    highlights: tr.map((item, i) => ({ tr: item, en: en[i] })),
    sort_order: sortOrder,
  };
  const id = text(formData, "id");
  const { error } = id
    ? await supabase.from("experience").update(row).eq("id", Number(id))
    : await supabase.from("experience").insert(row);
  if (error) {
    console.error("[admin] experience:", error.message);
    return failed(formData, "saveFailed");
  }
  refresh();
  redirect({ href: "/admin/experience?saved=1", locale: localeOf(formData) });
  return saved(formData);
}

export async function saveCertificate(_prev: FormState, formData: FormData): Promise<FormState> {
  const errors: Errors = {};
  required(errors, formData, "name", "issuer", "year");
  if (!errors.year && !/^\d{4}$/.test(text(formData, "year"))) errors.year = "year";
  const sortOrder = integer(errors, formData, "sortOrder");
  if (Object.keys(errors).length > 0) return invalid(formData, errors);

  const supabase = await adminClient();
  if (!supabase) return failed(formData, "unauthorized");

  const row = {
    name: text(formData, "name"),
    issuer: text(formData, "issuer"),
    year: text(formData, "year"),
    sort_order: sortOrder,
  };
  const id = text(formData, "id");
  const { error } = id
    ? await supabase.from("certificates").update(row).eq("id", Number(id))
    : await supabase.from("certificates").insert(row);
  if (error) {
    console.error("[admin] certificates:", error.message);
    return failed(formData, "saveFailed");
  }
  refresh();
  redirect({ href: "/admin/certificates?saved=1", locale: localeOf(formData) });
  return saved(formData);
}

export async function saveProject(_prev: FormState, formData: FormData): Promise<FormState> {
  const errors: Errors = {};
  const slug = text(formData, "slug").toLowerCase();
  const creating = text(formData, "mode") === "create";
  required(errors, formData, "titleTr", "titleEn", "descriptionTr", "descriptionEn");
  if (!slug) errors.slug = "required";
  else if (!slugPattern.test(slug)) errors.slug = "slug";
  const links = parseLinks(text(formData, "links"));
  if (!links) errors.links = "linkFormat";
  checkImage(errors, formData, "imageSrc", ["imageAltTr", "imageAltEn"]);
  const sortOrder = integer(errors, formData, "sortOrder");
  if (Object.keys(errors).length > 0 || !links) return invalid(formData, errors);

  const supabase = await adminClient();
  if (!supabase) return failed(formData, "unauthorized");

  const imageSrc = text(formData, "imageSrc");
  const row = {
    title_tr: text(formData, "titleTr"),
    title_en: text(formData, "titleEn"),
    description_tr: text(formData, "descriptionTr"),
    description_en: text(formData, "descriptionEn"),
    tech: list(text(formData, "tech")),
    links,
    featured: formData.get("featured") === "on",
    image_src: imageSrc || null,
    image_alt_tr: imageSrc ? text(formData, "imageAltTr") : null,
    image_alt_en: imageSrc ? text(formData, "imageAltEn") : null,
    sort_order: sortOrder,
  };
  const { error } = creating
    ? await supabase.from("projects").insert({ slug, ...row })
    : await supabase.from("projects").update(row).eq("slug", slug);
  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return invalid(formData, { slug: "slugTaken" });
    }
    console.error("[admin] projects:", error.message);
    return failed(formData, "saveFailed");
  }
  refresh();
  if (creating) {
    redirect({ href: `/admin/projects/${slug}?created=1`, locale: localeOf(formData) });
  }
  return saved(formData);
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  const errors: Errors = {};
  const slug = text(formData, "slug").toLowerCase();
  const creating = text(formData, "mode") === "create";
  required(
    errors,
    formData,
    "titleTr",
    "titleEn",
    "excerptTr",
    "excerptEn",
    "contentTr",
    "contentEn",
  );
  if (!slug) errors.slug = "required";
  else if (!slugPattern.test(slug)) errors.slug = "slug";
  checkImage(errors, formData, "coverSrc", ["coverAltTr", "coverAltEn"]);
  const publishedAt = text(formData, "publishedAt") || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt)) errors.publishedAt = "date";
  if (Object.keys(errors).length > 0) return invalid(formData, errors);

  const supabase = await adminClient();
  if (!supabase) return failed(formData, "unauthorized");

  const coverSrc = text(formData, "coverSrc");
  const row = {
    title_tr: text(formData, "titleTr"),
    title_en: text(formData, "titleEn"),
    excerpt_tr: text(formData, "excerptTr"),
    excerpt_en: text(formData, "excerptEn"),
    content_tr: String(formData.get("contentTr") ?? "").trim(),
    content_en: String(formData.get("contentEn") ?? "").trim(),
    cover_src: coverSrc || null,
    cover_alt_tr: coverSrc ? text(formData, "coverAltTr") : null,
    cover_alt_en: coverSrc ? text(formData, "coverAltEn") : null,
    published: formData.get("published") === "on",
    published_at: publishedAt,
  };
  const { error } = creating
    ? await supabase.from("posts").insert({ slug, ...row })
    : await supabase.from("posts").update(row).eq("slug", slug);
  if (error) {
    if (error.code === UNIQUE_VIOLATION) {
      return invalid(formData, { slug: "slugTaken" });
    }
    console.error("[admin] posts:", error.message);
    return failed(formData, "saveFailed");
  }
  refresh();
  if (creating) {
    redirect({ href: `/admin/posts/${slug}?created=1`, locale: localeOf(formData) });
  }
  return saved(formData);
}

type Table = "projects" | "posts" | "experience" | "certificates";

async function remove(formData: FormData, table: Table, column: "slug" | "id") {
  const supabase = await adminClient();
  const locale = localeOf(formData);
  if (!supabase) redirect({ href: "/admin", locale });
  else {
    const raw = text(formData, column);
    const { error } = await supabase
      .from(table)
      .delete()
      .eq(column, column === "id" ? Number(raw) : raw);
    if (error) console.error(`[admin] delete ${table}:`, error.message);
    else refresh();
  }
  redirect({ href: `/admin/${table}?deleted=1`, locale });
}

export async function deleteProject(formData: FormData) {
  await remove(formData, "projects", "slug");
}
export async function deletePost(formData: FormData) {
  await remove(formData, "posts", "slug");
}
export async function deleteExperience(formData: FormData) {
  await remove(formData, "experience", "id");
}
export async function deleteCertificate(formData: FormData) {
  await remove(formData, "certificates", "id");
}

export async function signOut(formData: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  refresh();
  redirect({ href: "/admin", locale: localeOf(formData) });
}
