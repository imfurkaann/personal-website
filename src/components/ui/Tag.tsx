import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-sm border border-rule px-2 py-0.5 text-sm text-muted">
      {children}
    </span>
  );
}
