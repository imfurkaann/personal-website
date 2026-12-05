"use client";

import { useEffect, useRef, useState } from "react";

type Props = { email: string; copy: string; copied: string };

export function CopyEmail({ email, copy, copied }: Props) {
  const [ok, setOk] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  async function onClick() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return;
    }
    setOk(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOk(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="pill"
      style={ok ? { background: "var(--success)", color: "var(--brand-ink)" } : undefined}
    >
      <span aria-live="polite">{ok ? copied : copy}</span>
    </button>
  );
}
