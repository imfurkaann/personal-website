import type { Localized } from "./profile";

export type Post = {
  slug: string;
  title: Localized;
  excerpt: Localized;
  content: Localized; // Markdown
  cover?: { src: string; alt: Localized };
  published: boolean;
  publishedAt: string; // ISO tarih
};

// Yalnızca yerel geliştirmede ve veritabanı yokken gösterilen yer tutucu yazı.
// Canlı sitede blog içeriği Supabase'deki `posts` tablosundan gelir.
export const samplePosts: Post[] = [
  {
    slug: "ornek-yazi",
    published: true,
    publishedAt: "2026-01-01",
    title: {
      tr: "[Örnek] Blog yazısı nasıl görünür",
      en: "[Sample] What a blog post looks like",
    },
    excerpt: {
      tr: "TODO: Bu yazı yer tutucudur. Gerçek yazıları /admin panelinden ekle.",
      en: "TODO: This post is a placeholder. Add real posts from the /admin panel.",
    },
    content: {
      tr: "## Yer tutucu\n\nBu yazı yalnızca tasarımı göstermek için var. **Gerçek içerik** admin panelinden eklenir.\n\n- Başlıklar\n- Listeler\n- `kod` ve bağlantılar\n\n> Alıntılar da böyle görünür.\n\n```python\nprint(\"merhaba\")\n```",
      en: "## Placeholder\n\nThis post only exists to show the design. **Real content** is added from the admin panel.\n\n- Headings\n- Lists\n- `code` and links\n\n> Quotes look like this.\n\n```python\nprint(\"hello\")\n```",
    },
  },
];
