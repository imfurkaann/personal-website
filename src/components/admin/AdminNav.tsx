"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { Close, Menu } from "@/components/ui/Icons";

const items = [
  { key: "overview", href: "/admin" },
  { key: "profile", href: "/admin/profile" },
  { key: "experience", href: "/admin/experience" },
  { key: "certificates", href: "/admin/certificates" },
  { key: "projects", href: "/admin/projects" },
  { key: "posts", href: "/admin/posts" },
] as const;

// Geniş ekranda sabit yan menü, dar ekranda açılır menü.
export function AdminNav({ footer }: { footer: ReactNode }) {
  const t = useTranslations("admin");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className="border-b border-line bg-surface lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-16 items-center justify-between gap-3 px-4 lg:h-20 lg:px-6">
        <Link href="/admin" className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
          <span aria-hidden="true" className="size-3 rounded-sm bg-accent" />
          {t("brand")}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? t("menu.close") : t("menu.open")}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex size-11 items-center justify-center rounded-full border border-line hover:border-accent hover:text-accent-strong lg:hidden"
        >
          {open ? <Close /> : <Menu />}
        </button>
      </div>

      <div
        id="admin-menu"
        className={`${open ? "flex" : "hidden"} flex-col gap-6 px-3 pb-5 lg:flex lg:h-[calc(100%-5rem)] lg:justify-between`}
      >
        <nav aria-label={t("menu.label")}>
          <ul className="flex flex-col gap-1">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-control px-3 text-base font-medium ${
                    isActive(item.href)
                      ? "bg-accent-soft text-accent-strong"
                      : "text-muted hover:bg-paper hover:text-ink"
                  }`}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {footer}
      </div>
    </aside>
  );
}
