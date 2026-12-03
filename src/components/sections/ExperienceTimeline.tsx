import type { Experience } from "@/content/profile";
import type { Locale } from "@/lib/i18n/routing";

// Deneyim gerçek bir zaman sırasıdır: yeniden eskiye dizilen kartlar.
export function ExperienceTimeline({ items, locale }: { items: Experience[]; locale: Locale }) {
  return (
    <ol className="flex flex-col gap-4">
      {items.map((item) => (
        <li
          key={`${item.company}-${item.role}`}
          className="grid gap-x-10 gap-y-3 rounded-card border border-line bg-paper/80 p-6 sm:p-8 md:grid-cols-12"
        >
          <p className="text-muted md:col-span-3">{item.period[locale]}</p>
          <div className="flex flex-col gap-3 md:col-span-9">
            <div>
              <h2 className="text-2xl tracking-tight">{item.company}</h2>
              <p className="font-medium text-accent-strong">{item.role}</p>
            </div>
            <ul className="flex max-w-2xl flex-col gap-2 text-muted">
              {item.highlights.map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-line" />
                  {h[locale]}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
