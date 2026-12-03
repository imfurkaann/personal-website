import type { ReactNode } from "react";

type Props = { title: string; lede?: string; children?: ReactNode };

// Alt sayfaların ortak başlık bölümü.
export function PageIntro({ title, lede, children }: Props) {
  return (
    <header className="wrap flex flex-col gap-6 pt-16 pb-12 sm:pt-24">
      <h1 className="text-display max-w-4xl">{title}</h1>
      {lede && <p className="max-w-2xl text-lede text-muted">{lede}</p>}
      {children}
    </header>
  );
}
