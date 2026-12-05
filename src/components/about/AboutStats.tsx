type Item = { value: string; label: string; note?: string; dots?: boolean };

/** Küçük rakam satırı; ilk kartta 4 noktadan 2'si dolu (CSS/SVG). */
export function AboutStats({ items }: { items: Item[] }) {
  return (
    <ul className="mt-12 grid gap-3 sm:grid-cols-3">
      {items.map((it) => (
        <li key={it.label} className="rounded-card bg-tile p-6">
          <p className="font-display text-4xl font-bold tracking-tight text-ink">{it.value}</p>
          <p className="mt-2 text-sm text-muted">{it.label}</p>
          {it.dots && (
            <div className="mt-4 flex items-center gap-3">
              <svg width="76" height="12" viewBox="0 0 76 12" aria-hidden="true">
                {[6, 26, 46, 66].map((cx, i) => (
                  <circle key={cx} cx={cx} cy="6" r="5" fill={i < 2 ? "var(--brand)" : "none"} stroke={i < 2 ? "var(--brand)" : "var(--grey)"} strokeWidth="1.5" />
                ))}
              </svg>
              {it.note && <span className="label">{it.note}</span>}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
