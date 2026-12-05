import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { SkillArt, type ArtKind } from "@/components/skills/SkillArt";
import styles from "@/components/skills/Skills.module.css";

type Card = { title: string; text: string; tags: string[] };
const kinds: ArtKind[] = ["data", "llm", "image", "tools"];

export async function Skills() {
  const t = await getTranslations("skills");
  const cards = t.raw("cards") as Card[];

  return (
    <section id="skills" className="section wrap" aria-labelledby="skills-title">
      <Reveal className={styles.head}>
        <p className="label">{t("label")}</p>
        <h2 id="skills-title" className="h-xl mt-4">{t("title")}</h2>
        <p className={styles.intro}>{t("intro")}</p>
      </Reveal>
      <ul className={`${styles.grid} list-none`}>
        {cards.map((c, n) => (
          <Reveal as="li" key={c.title} delay={n * 90} className={styles.card}>
            <div className={styles.stage}>
              {/* TODO(görsel): istenirse çizim yerine görsel konabilir */}
              <SkillArt kind={kinds[n]} />
            </div>
            <div className={styles.body}>
              <h3 className={styles.title}>{c.title}</h3>
              <p className={styles.text}>{c.text}</p>
              <ul className={styles.tags}>
                {c.tags.map((tag) => (
                  <li key={tag} className={styles.tag}>{tag}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
