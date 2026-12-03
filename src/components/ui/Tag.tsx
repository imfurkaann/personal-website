import type { ReactNode } from "react";

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block rounded-full border border-line bg-paper/80 px-3 py-1 text-sm text-muted">
      {children}
    </span>
  );
}
