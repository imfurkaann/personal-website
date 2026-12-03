import type { Certificate } from "@/content/profile";

export function CertificateList({ items }: { items: Certificate[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map((c, i) => (
        <li
          key={`${c.name}-${i}`}
          className="flex flex-col gap-6 rounded-card border border-line bg-surface p-6"
        >
          <p className="font-display text-5xl font-semibold tracking-tight text-accent-strong">{c.year}</p>
          <div>
            <h2 className="text-xl tracking-tight">{c.name}</h2>
            <p className="text-muted">{c.issuer}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
