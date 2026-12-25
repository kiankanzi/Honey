import type { Metadata } from "next";
import { langs, localPath, type Lang } from "./i18n";

/** What a link shows when it's sent to someone, on pages with no picture of their own. */
export const shareImage = (lang: Lang) => ({
  url: "/images/share.jpg",
  width: 1200,
  height: 630,
  alt: lang === "fa" ? "شیشهٔ عسل گل‌های وحشی دسترنج کنار نان و پنیر" : "A jar of Dastranj wildflower honey beside bread and cheese",
});

/** Title, description and the page's two addresses. Give it the Persian address: "/shop". */
export function pageMeta(lang: Lang, path: string, title: string, description?: string, image?: string): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: localPath(lang, path),
      languages: { ...Object.fromEntries(langs.map((l) => [l, localPath(l, path)])), "x-default": path },
    },
    openGraph: { title, description, url: localPath(lang, path), locale: lang === "fa" ? "fa_IR" : "en_GB", type: "website", images: [image ?? shareImage(lang)] },
  };
}
