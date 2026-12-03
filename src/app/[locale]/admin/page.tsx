import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CertificatesAdmin } from "@/components/admin/CertificatesAdmin";
import { ExperienceAdmin } from "@/components/admin/ExperienceAdmin";
import { LoginForm } from "@/components/admin/LoginForm";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { ProjectsAdmin } from "@/components/admin/ProjectsAdmin";
import { signOut } from "@/lib/admin/actions";
import { getProfile, getProjects } from "@/lib/content";
import { adminEmail, supabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ edit?: string }>;
};

export default async function AdminPage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");

  if (!supabaseConfigured) {
    return <p className="text-muted">{t("notConfigured")}</p>;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || user.email !== adminEmail) {
    return (
      <div className="flex flex-col gap-8">
        <h1 className="font-display text-4xl">{t("title")}</h1>
        <LoginForm />
      </div>
    );
  }

  const { edit } = await searchParams;
  const [profile, projects, experienceRes, certificatesRes] = await Promise.all([
    getProfile(),
    getProjects(),
    supabase.from("experience").select("*").order("sort_order").order("id"),
    supabase.from("certificates").select("*").order("sort_order").order("id"),
  ]);

  const experience = (experienceRes.data ?? []).map((r) => ({
    id: r.id as number,
    role: r.role as string,
    company: r.company as string,
    period: { tr: r.period_tr as string, en: r.period_en as string },
    highlights: r.highlights as { tr: string; en: string }[],
  }));

  const certificates = (certificatesRes.data ?? []).map((r) => ({
    id: r.id as number,
    name: r.name as string,
    issuer: r.issuer as string,
    year: r.year as string,
  }));

  const editing = edit ? projects.find((p) => p.slug === edit) : undefined;

  return (
    <div className="flex flex-col gap-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-4xl">{t("title")}</h1>
        <form action={signOut}>
          <button type="submit" className="text-sm underline underline-offset-4 hover:text-accent">
            {t("signOut")}
          </button>
        </form>
      </div>
      <ProfileForm profile={profile} />
      <ProjectsAdmin projects={projects} editing={editing} />
      <ExperienceAdmin items={experience} />
      <CertificatesAdmin items={certificates} />
    </div>
  );
}
