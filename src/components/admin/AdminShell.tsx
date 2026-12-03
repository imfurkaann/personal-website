import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ArrowUpRight } from "@/components/ui/Icons";
import { signOut } from "@/lib/admin/actions";
import { AdminNav } from "./AdminNav";
import { HiddenLocale } from "./HiddenLocale";

export async function AdminShell({ email, children }: { email: string; children: ReactNode }) {
  const t = await getTranslations("admin");

  const footer = (
    <div className="flex flex-col gap-4 border-t border-line px-3 pt-4">
      <div className="flex items-center gap-2">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 rounded-control text-muted hover:text-accent"
      >
        {t("viewSite")}
        <ArrowUpRight className="size-4" />
      </Link>
      <p className="truncate text-sm text-muted" title={email}>
        {email}
      </p>
      <form action={signOut}>
        <HiddenLocale />
        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-line font-medium hover:border-accent hover:text-accent"
        >
          {t("signOut")}
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <AdminNav footer={footer} />
      <main id="main" className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-8 lg:py-14">
        {children}
      </main>
    </div>
  );
}
