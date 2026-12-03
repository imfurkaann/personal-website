"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { LocaleSwitcher } from "@/components/ui/LocaleSwitcher";
import { Close, Menu } from "@/components/ui/Icons";

const items = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "experience", href: "/experience" },
  { key: "projects", href: "/projects" },
  { key: "blog", href: "/blog" },
  { key: "certificates", href: "/certificates" },
  { key: "contact", href: "/contact" },
] as const;

export function SiteHeader() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  const linkClass = (href: string) =>
    `rounded-full px-3 py-2 text-sm font-medium transition-colors hover:text-accent-strong ${
      isActive(href) ? "bg-accent-soft text-accent-strong" : "text-muted"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur">
      <a
        href="#main"
        className="absolute left-4 top-2 -translate-y-20 rounded-full bg-accent px-4 py-2 text-accent-ink focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <nav aria-label={t("label")} className="wrap flex h-16 items-center">
        <div className="flex w-full items-center justify-end gap-3 lg:gap-6">
          <ul className="hidden items-center gap-1 lg:flex">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={linkClass(item.href)}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
          <LocaleSwitcher />
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line hover:border-accent hover:text-accent-strong lg:hidden"
          >
            {open ? <Close /> : <Menu />}
          </button>
          </div>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-paper lg:hidden">
          <ul className="wrap flex flex-col py-3">
            {items.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block border-b border-line py-4 font-display text-2xl ${
                    isActive(item.href) ? "text-accent-strong" : "text-ink"
                  }`}
                >
                  {t(item.key)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
