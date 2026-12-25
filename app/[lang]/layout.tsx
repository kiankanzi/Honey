import type { Metadata, Viewport } from "next";
import { Estedad, Hanken_Grotesk, Sorts_Mill_Goudy, Vazirmatn } from "next/font/google";
import { LangProvider } from "@/components/store/lang";
import { Toaster } from "@/components/ui/sonner";
import { dirOf, langs } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { shareImage } from "@/lib/meta";
import { site } from "@/lib/site";
import "../globals.css";

/* Persian is what most people get, so its two families load first. English ones only when they're used. */
// Next has no measurements for Estedad, so it can't make a fallback in the same size.
const estedad = Estedad({ variable: "--font-estedad", subsets: ["arabic"], display: "swap", adjustFontFallback: false });
const vazirmatn = Vazirmatn({ variable: "--font-vazirmatn", subsets: ["arabic"], display: "swap" });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap", preload: false });
const goudy = Sorts_Mill_Goudy({ variable: "--font-goudy", subsets: ["latin"], weight: "400", display: "swap", preload: false });

export const generateStaticParams = () => langs.map((lang) => ({ lang }));

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  return {
    metadataBase: new URL(site.url),
    title: { default: site.title[lang], template: `%s | ${site.name[lang]}` },
    description: site.description[lang],
    openGraph: { siteName: site.name[lang], type: "website", locale: lang === "fa" ? "fa_IR" : "en_GB", images: [shareImage(lang)] },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#f8efdf" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${estedad.variable} ${vazirmatn.variable} ${hanken.variable} ${goudy.variable}`}>
      <body className="flex min-h-svh flex-col">
        <LangProvider lang={lang}>
          {children}
          <Toaster position={lang === "fa" ? "bottom-right" : "bottom-left"} mobileOffset={{ bottom: "calc(var(--dock-h) + 0.75rem)" }} dir={dirOf(lang)} />
        </LangProvider>
      </body>
    </html>
  );
}
