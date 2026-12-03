import type { Localized } from "./profile";

export type Project = {
  slug: string;
  title: Localized;
  description: Localized;
  tech: string[];
  links: { label: string; href: string }[];
  image: { src: string; alt: Localized };
};

// TODO: Projeler buraya eklenecek. Her kayıt iki dilde başlık ve açıklama,
// teknoloji listesi, bağlantılar ve bir görsel içerir.
export const projects: Project[] = [];
