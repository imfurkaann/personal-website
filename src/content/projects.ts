import type { Localized } from "./profile";

export type Project = {
  slug: string;
  title: Localized;
  description: Localized;
  tech: string[];
  featured: boolean;
  links: { label: string; href: string }[];
  // TODO: Proje görselleri eklendiğinde bu alanı doldur.
  image?: { src: string; alt: Localized };
};

export const projects: Project[] = [
  {
    slug: "hotel-ai",
    featured: true,
    title: { tr: "Dosi Bot: Otel Asistanı", en: "Dosi Bot: Hotel Assistant" },
    description: {
      tr: "Oteller için sesli ve yazılı, çok dilli bir misafir asistanı. Çok ajanlı yapısı, otel dokümanları üzerinde RAG ve veritabanı entegrasyonu ile çalışır.",
      en: "A multilingual voice and chat guest assistant for hotels. Its multi-agent design combines RAG over hotel documents with database integration.",
    },
    tech: ["Python", "FastAPI", "RAG", "OpenAI Whisper", "Redis", "SQLAlchemy"],
    links: [{ label: "GitHub", href: "https://github.com/imfurkaann/hotel_ai" }],
  },
  {
    slug: "calorie-ai",
    featured: true,
    title: { tr: "CaloriAI: Kalori Hesaplama API", en: "CaloriAI: Calorie Estimation API" },
    description: {
      tr: "Yemek görsellerinden kalori ve besin değeri tahmin eden bir backend. GPT-4o ile çalışır, Gemini'ye yedeklenir ve sonuçları USDA verisiyle doğrular.",
      en: "A backend that estimates calories and nutrition from food images. It runs on GPT-4o with Gemini as fallback and checks results against USDA data.",
    },
    tech: ["Python", "FastAPI", "Celery", "Redis", "PostgreSQL", "OpenAI API"],
    links: [{ label: "GitHub", href: "https://github.com/imfurkaann/calorie-ai" }],
  },
  {
    slug: "llm-rag",
    featured: true,
    title: {
      tr: "Doküman Analizi ve Soru-Cevap Botu",
      en: "Document Analysis and Q&A Bot",
    },
    description: {
      tr: "CSV, TXT ve PDF dosyası yükleyip içeriği hakkında soru sorulabilen bir bot. Chroma ile anlamsal arama yapar.",
      en: "A bot where you upload CSV, TXT or PDF files and ask questions about their content. It uses Chroma for semantic retrieval.",
    },
    tech: ["Python", "LangChain", "OpenAI", "Chroma", "Gradio"],
    links: [{ label: "GitHub", href: "https://github.com/imfurkaann/LLM-RAG" }],
  },
  {
    slug: "automl",
    featured: false,
    title: { tr: "AutoML Projesi", en: "AutoML Project" },
    description: {
      tr: "Veri yüklemekten model eğitimine kadar makine öğrenmesi sürecini otomatikleştiren bir web arayüzü. İstatistik, grafik ve performans metrikleri üretir.",
      en: "A web interface that automates the machine learning pipeline, from data upload to model training. It produces statistics, charts and performance metrics.",
    },
    tech: ["Python", "scikit-learn", "Pandas", "MongoDB"],
    links: [{ label: "GitHub", href: "https://github.com/imfurkaann/autoML" }],
  },
  {
    slug: "multiple-disease-detection",
    featured: false,
    title: {
      tr: "Çoklu Hastalık Risk Tahmini",
      en: "Multiple Disease Risk Prediction",
    },
    description: {
      tr: "Kalp krizi riski, vücut yağ oranı ve astım için risk tahmini yapan bir yapay zeka modeli ve web arayüzü. Tıbbi tanı yerine geçmez.",
      en: "An AI model and web interface that estimate risk for heart attack, body fat and asthma. It is not a medical diagnosis.",
    },
    tech: ["Python", "Machine Learning", "Gradio"],
    links: [
      { label: "GitHub", href: "https://github.com/imfurkaann/Multiple-Disease-Detection" },
    ],
  },
];
