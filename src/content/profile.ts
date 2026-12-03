import type { Locale } from "@/lib/i18n/routing";

export type Localized = Record<Locale, string>;

export type Experience = {
  role: string;
  company: string;
  period: Localized;
  highlights: Localized[];
};

export type Certificate = {
  name: string;
  issuer: string;
  year: string;
};

// TODO: Site adresi (Vercel alan adı veya özel domain) belli olunca değiştir.
export const profile = {
  name: "Furkan Çelik",
  title: {
    tr: "Software & AI Engineer",
    en: "Software & AI Engineer",
  } satisfies Localized,
  intro: {
    tr: "Yapay zeka destekli yazılımlar geliştiriyorum: veri analizinden büyük dil modeli uygulamalarına kadar uçtan uca.",
    en: "I build AI-powered software, from data analysis to large language model applications, end to end.",
  } satisfies Localized,
  summary: {
    tr: "Matematik ve Bilgisayar Bilimleri okudum. Python ile veri odaklı yazılımlar ve büyük dil modeli (LLM) uygulamaları geliştiriyorum. Sağlık, üretim ve konaklama gibi alanlarda makine öğrenmesi ve RAG tabanlı çözümler yaptım.",
    en: "I studied Mathematics and Computer Science. I build data-driven software and large language model (LLM) applications with Python. I have worked on machine learning and RAG-based solutions in healthcare, manufacturing and hospitality.",
  } satisfies Localized,
  email: "imfurkaann@gmail.com",
  socials: [
    { label: "GitHub", href: "https://github.com/imfurkaann" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/imfurkaann/" },
    // TODO: Diğer sosyal medya hesaplarını ekle (X, Medium vb.).
  ],
  experience: [
    {
      role: "Software & AI Engineer",
      company: "CloudSpark",
      period: { tr: "Kasım 2026 – Devam ediyor", en: "November 2026 – Present" },
      // TODO: Bu pozisyondaki işleri daha ayrıntılı yaz.
      highlights: [
        {
          tr: "Yazılım ve yapay zeka projelerinde geliştirme yapıyorum.",
          en: "I develop software and AI projects.",
        },
      ],
    },
    {
      role: "Data Scientist Intern",
      company: "Nevisoft",
      period: { tr: "Aralık 2022 – Haziran 2023", en: "December 2022 – June 2023" },
      highlights: [
        {
          tr: "Veri hazırlama ve model karşılaştırma için yeniden kullanılabilir bir makine öğrenmesi iş akışı ve Ar-Ge ortamı kurdum.",
          en: "Built a reusable machine learning workflow and research environment for data preparation and model comparison.",
        },
        {
          tr: "Böbrek hastalığı tespiti için bir sınıflandırma modeli, üretim hatalarını yaklaşık dört saat önceden tahmin eden bir zaman serisi modeli geliştirdim.",
          en: "Developed a classification model for kidney disease detection and a time-series model that predicts production errors about four hours ahead.",
        },
      ],
    },
    {
      role: "AI Developer",
      company: "CranioCatch",
      period: { tr: "Haziran 2023 – Aralık 2023", en: "June 2023 – December 2023" },
      highlights: [
        {
          tr: "İşaret dilleri için Stable Diffusion ve ControlNet ile sentetik görsel veri seti oluşturdum.",
          en: "Generated synthetic image datasets for sign languages with Stable Diffusion and ControlNet.",
        },
        {
          tr: "Diş hekimleri için RAG tabanlı bir soru-cevap sistemi ve yerel çalışan bir dil modeli çözümüne katkı sağladım.",
          en: "Contributed to a RAG-based question answering system for dentists and a locally running language model solution.",
        },
      ],
    },
  ] satisfies Experience[],
  // TODO: Aşağıdaki örnek kayıtlar geçicidir; gerçek sertifikalarla değiştir.
  certificates: [
    { name: "Örnek Sertifika", issuer: "Örnek Kurum", year: "2026" },
  ] satisfies Certificate[],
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
