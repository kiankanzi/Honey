import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Vazirmatn } from "next/font/google";
import { LangProvider } from "@/components/store/lang";
import { Toaster } from "@/components/ui/sonner";
import { dirOf, langs } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { showLoader } from "@/lib/loading";
import { shareImage } from "@/lib/meta";
import { site } from "@/lib/site";
import "../globals.css";

/* One family for each language. Persian is what most people get, so that one loads first. */
const vazirmatn = Vazirmatn({ variable: "--font-vazirmatn", subsets: ["arabic"], display: "swap" });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap", preload: false });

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

export const viewport: Viewport = { themeColor: "#fffcf6" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await pageLang();
  return (
    <html lang={lang} dir={dirOf(lang)} className={`${vazirmatn.variable} ${hanken.variable}`} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        {/* The loading screen has to be in place before the first paint, so this can't wait for the rest of the code. */}
        <script dangerouslySetInnerHTML={{ __html: showLoader }} />
        <LangProvider lang={lang}>
          {children}
          <Toaster position={lang === "fa" ? "bottom-right" : "bottom-left"} mobileOffset={{ bottom: "calc(var(--dock-h) + 0.75rem)" }} dir={dirOf(lang)} />
        </LangProvider>
      </body>
    </html>
  );
}
