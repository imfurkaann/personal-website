"use server";

import { revalidatePath } from "next/cache";
import { adminEmail } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !adminEmail || user.email !== adminEmail) {
    throw new Error("Unauthorized");
  }
  return supabase;
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseLinks(value: string): { label: string; href: string }[] {
  return lines(value).map((line) => {
    const [label = "", ...rest] = line.split("|");
    const href = rest.join("|").trim();
    if (!label.trim() || !/^https?:\/\//.test(href)) {
      throw new Error(`Invalid link line: ${line}`);
    }
    return { label: label.trim(), href };
  });
}

function parseHighlights(tr: string, en: string): { tr: string; en: string }[] {
  const trLines = lines(tr);
  const enLines = lines(en);
  return trLines.map((item, i) => ({ tr: item, en: enLines[i] ?? item }));
}

function refresh() {
  revalidatePath("/", "layout");
}

export async function saveProfile(formData: FormData) {
  const supabase = await requireAdmin();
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
    socials: parseLinks(text(formData, "socials")),
    skills: parseList(text(formData, "skills")),
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function saveProject(formData: FormData) {
  const supabase = await requireAdmin();
  const slug = text(formData, "slug").toLowerCase();
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error("Invalid slug");

  const { error } = await supabase.from("projects").upsert({
    slug,
    title_tr: text(formData, "titleTr"),
    title_en: text(formData, "titleEn"),
    description_tr: text(formData, "descriptionTr"),
    description_en: text(formData, "descriptionEn"),
    tech: parseList(text(formData, "tech")),
    links: parseLinks(text(formData, "links")),
    featured: formData.get("featured") === "on",
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteProject(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("slug", text(formData, "slug"));
  if (error) throw new Error(error.message);
  refresh();
}

export async function addExperience(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("experience").insert({
    role: text(formData, "role"),
    company: text(formData, "company"),
    period_tr: text(formData, "periodTr"),
    period_en: text(formData, "periodEn"),
    highlights: parseHighlights(text(formData, "highlightsTr"), text(formData, "highlightsEn")),
    sort_order: Number(text(formData, "sortOrder")) || 0,
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteExperience(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("experience")
    .delete()
    .eq("id", Number(text(formData, "id")));
  if (error) throw new Error(error.message);
  refresh();
}

export async function addCertificate(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.from("certificates").insert({
    name: text(formData, "name"),
    issuer: text(formData, "issuer"),
    year: text(formData, "year"),
    sort_order: Number(text(formData, "sortOrder")) || 0,
  });
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteCertificate(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase
    .from("certificates")
    .delete()
    .eq("id", Number(text(formData, "id")));
  if (error) throw new Error(error.message);
  refresh();
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  refresh();
}
