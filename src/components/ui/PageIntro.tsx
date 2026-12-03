import type { ReactNode } from "react";

type Props = { title: string; lede?: string; children?: ReactNode };

// Alt sayfaların ortak başlık bölümü: ana sayfadaki kalın ad ile aynı ağırlık.
export function PageIntro({ title, lede, children }: Props) {
  return (
    <header className="wrap flex flex-col gap-5 pt-14 pb-10 sm:pt-20 sm:pb-12">
      <h1 className="text-title font-bold">{title}</h1>
      {lede && <p className="max-w-2xl text-lede text-muted">{lede}</p>}
      {children}
    </header>
  );
}
