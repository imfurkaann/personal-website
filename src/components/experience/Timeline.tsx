import s from "./Timeline.module.css";
import { Reveal } from "@/components/ui/Reveal";

export type TimelineItem = { role: string; org: string; date: string; points: string[] };

const tones = ["lime", "pink", "brand", "ink"] as const;

/** Deneyim kartları: imza çerçeve, sert gölge ve hafif eğim; kaydırınca sırayla belirir. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className={s.list}>
      {items.map((it, i) => (
        <Reveal as="li" key={it.org} className={s.item} delay={80}>
          <article className={`${s.card} ${i % 2 ? s.tiltR : s.tiltL}`}>
            <header className={s.head}>
              <span className={`${s.org} ${s[tones[i % tones.length]]}`}>{it.org}</span>
              <time className={s.date}>{it.date}</time>
            </header>
            <h3 className={s.role}>{it.role}</h3>
            <ul className={s.points}>
              {it.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        </Reveal>
      ))}
    </ol>
  );
}
