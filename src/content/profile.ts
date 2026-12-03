import type { Locale } from "@/lib/i18n/routing";

export type Localized = Record<Locale, string>;

// TODO: Site adresi (Vercel alan adı veya özel domain) belli olunca değiştir.
export const profile = {
  name: "Furkan Çelik",
  title: {
    tr: "Yazılım ve Yapay Zeka Mühendisi",
    en: "Software & AI Engineer",
  } satisfies Localized,
  summary: {
    tr: "Matematik ve Bilgisayar Bilimleri okudum. Python ile veri odaklı yazılımlar ve büyük dil modeli (LLM) uygulamaları geliştiriyorum. Sağlık, üretim ve konaklama gibi alanlarda makine öğrenmesi ve RAG tabanlı çözümler yaptım.",
    en: "I studied Mathematics and Computer Science. I build data-driven software and large language model (LLM) applications with Python. I have worked on machine learning and RAG-based solutions in healthcare, manufacturing and hospitality.",
  } satisfies Localized,
  links: {
    github: "https://github.com/imfurkaann",
    linkedin: "https://www.linkedin.com/in/imfurkaann/",
    email: "imfurkaann@gmail.com",
  },
  skills: [
    "Python",
    "SQL",
    "Pandas",
    "NumPy",
    "scikit-learn",
    "LangChain",
    "LLM",
    "RAG",
    "Prompt Engineering",
    "Stable Diffusion",
    "Computer Vision",
    "Matplotlib",
    "Seaborn",
    "Git",
    "Google Cloud Platform",
  ],
  siteUrl: "http://localhost:3000",
};
