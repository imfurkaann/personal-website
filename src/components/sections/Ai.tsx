import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { RagPipeline } from "@/components/ai/RagPipeline";
import styles from "@/components/ai/Ai.module.css";

type Step = { label: string; text: string };
type Mini = { title: string; tag: string; text: string };

export async function Ai() {
  const t = await getTranslations("ai");
  const steps = t.raw("pipeline.steps") as Step[];
  const cards = t.raw("cards") as Mini[];

  return (
    <section id="ai" className="section wrap" aria-labelledby="ai-title">
      <div className={styles.grid}>
        <Reveal className={styles.copy}>
          <p className="label">{t("label")}</p>
          <h2 id="ai-title" className="h-xl">{t("title")}</h2>
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
        </Reveal>
        <Reveal delay={120}>
          <RagPipeline title={t("pipeline.title")} hint={t("pipeline.hint")} steps={steps} />
        </Reveal>
      </div>
      <ul className={styles.cards}>
        {cards.map((c, n) => (
          <Reveal as="li" key={c.title} delay={n * 90} className={styles.mini}>
            <h3 className={styles.miniTitle}>{c.title}</h3>
            <p className={styles.miniText}>{c.text}</p>
            <p className={styles.tag}>{c.tag}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
