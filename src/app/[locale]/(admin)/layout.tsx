import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { HiddenLocale } from "@/components/admin/HiddenLocale";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdminSession } from "@/lib/admin/auth";
import { signOut } from "@/lib/admin/actions";

// Yönetim sayfaları her istekte oturuma göre üretilir; derlemede dondurulmaz.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

function Centered({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-card border border-line bg-surface p-8">
        {children}
      </div>
    </main>
  );
}

export default async function AdminLayout({ children, params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, session] = await Promise.all([getTranslations("admin"), getAdminSession()]);

  if (session.state === "unconfigured") {
    return (
      <Centered>
        <h1 className="text-3xl tracking-tight">{t("title")}</h1>
        <p className="text-muted">{t("notConfigured")}</p>
      </Centered>
    );
  }

  if (session.state === "signedOut") {
    return (
      <Centered>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl tracking-tight">{t("login.title")}</h1>
          <p className="text-muted">{t("login.text")}</p>
        </div>
        <LoginForm />
      </Centered>
    );
  }

  if (session.state === "forbidden") {
    return (
      <Centered>
        <h1 className="text-3xl tracking-tight">{t("forbidden.title")}</h1>
        <p className="text-muted">{t("forbidden.text", { email: session.email })}</p>
        <form action={signOut}>
          <HiddenLocale />
          <button
            type="submit"
            className="inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-medium text-accent-ink hover:bg-accent-strong"
          >
            {t("signOut")}
          </button>
        </form>
      </Centered>
    );
  }

  return <AdminShell email={session.email}>{children}</AdminShell>;
}
