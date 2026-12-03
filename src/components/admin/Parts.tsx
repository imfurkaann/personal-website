import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { Plus } from "@/components/ui/Icons";

export function AdminHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="flex max-w-2xl flex-col gap-2">
        <h1 className="text-4xl tracking-tight sm:text-5xl">{title}</h1>
        {description && <p className="text-lede text-muted">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function NewButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-medium text-accent-ink hover:bg-accent-strong"
    >
      <Plus className="size-5" />
      {children}
    </Link>
  );
}

export function Notice({ tone = "success", children }: { tone?: "success" | "warning"; children: ReactNode }) {
  return (
    <p
      role="status"
      className={`mb-8 rounded-control border px-4 py-3 ${
        tone === "success" ? "border-success text-success" : "border-accent text-ink"
      }`}
    >
      {children}
    </p>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-card border border-dashed border-line p-8">
      <h2 className="text-2xl tracking-tight">{title}</h2>
      <p className="max-w-lg text-muted">{text}</p>
      {action}
    </div>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${
        tone === "accent" ? "bg-accent-soft text-accent-strong" : "border border-line text-muted"
      }`}
    >
      {children}
    </span>
  );
}

// Liste satırı: sol tarafta bilgi, sağda düzenle bağlantısı.
export function ListRow({
  href,
  title,
  meta,
  pills,
  editLabel,
}: {
  href: string;
  title: string;
  meta?: string;
  pills?: ReactNode;
  editLabel: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-control border border-line bg-surface px-5 py-4 hover:border-accent"
      >
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-display text-xl font-semibold tracking-tight group-hover:text-accent-strong">
            {title}
          </span>
          {meta && <span className="truncate text-muted">{meta}</span>}
        </div>
        <div className="flex items-center gap-3">
          {pills}
          <span className="font-medium text-accent-strong">{editLabel}</span>
        </div>
      </Link>
    </li>
  );
}
