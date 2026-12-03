import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowRight } from "./Icons";

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 font-medium text-ink hover:text-accent-strong"
    >
      {children}
      <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
