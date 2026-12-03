import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { SectionLink } from "./SectionLink";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  external?: boolean;
};

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-medium transition-colors";
const variants = {
  primary: "bg-accent text-accent-ink hover:bg-accent-strong",
  secondary: "border border-line bg-paper text-ink hover:border-accent hover:text-accent-strong",
};

export function ButtonLink({ href, children, variant = "primary", external }: Props) {
  const className = `${base} ${variants[variant]}`;
  if (href.startsWith("#")) {
    return (
      <SectionLink id={href.slice(1)} className={className}>
        {children}
      </SectionLink>
    );
  }
  if (external || /^(https?:|mailto:)/.test(href)) {
    return (
      <a
        href={href}
        className={className}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
