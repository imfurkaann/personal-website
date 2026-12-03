import type { ReactNode } from "react";

type Props = { id: string; title: string; lede?: string; children: ReactNode };

// Ana sayfadaki bölümlerin ortak çerçevesi.
export function Section({ id, title, lede, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-section">
      <div className="wrap flex flex-col gap-10">
        <header className="flex flex-col gap-4">
          <h2 id={`${id}-title`} className="text-title font-bold">
            {title}
          </h2>
          {lede && <p className="max-w-2xl text-lede text-muted">{lede}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}
