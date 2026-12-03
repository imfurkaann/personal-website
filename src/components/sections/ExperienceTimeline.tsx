import type { Experience } from "@/content/profile";
import type { Locale } from "@/lib/i18n/routing";

// Deneyim gerçek bir zaman sırasıdır; bu yüzden dikey çizgi anlam taşır.
export function ExperienceTimeline({ items, locale }: { items: Experience[]; locale: Locale }) {
  return (
    <ol className="relative ml-2 flex flex-col gap-12 border-l border-line pl-8 sm:ml-3 sm:pl-12">
      {items.map((item) => (
        <li key={`${item.company}-${item.role}`} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[2.45rem] top-2 size-3 rounded-full bg-accent ring-4 ring-paper sm:-left-[3.45rem]"
          />
          <p className="text-muted">{item.period[locale]}</p>
          <h3 className="mt-1 text-2xl tracking-tight sm:text-3xl">{item.company}</h3>
          <p className="font-medium text-accent-strong">{item.role}</p>
          <ul className="mt-4 flex max-w-2xl flex-col gap-2 text-muted">
            {item.highlights.map((h, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-line" />
                {h[locale]}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
