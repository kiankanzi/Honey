import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Arrivals } from "@/components/arrivals";
import { LangProvider } from "@/components/store/lang";
import { Toasts } from "@/components/ui/toasts";
import { dirOf, langs } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { showLoader } from "@/lib/loading";
import { shareImage } from "@/lib/meta";
import { site } from "@/lib/site";
import "../globals.css";

/** One typeface for each language, asked for before anything else. See @font-face in globals.css. */
const typeface = { fa: "/fonts/vazirmatn-1.woff2", en: "/fonts/hanken-grotesk-1.woff2" };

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
    <html lang={lang} dir={dirOf(lang)} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col">
        <link rel="preload" href={typeface[lang]} as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* The loading screen has to be in place before the first paint, so this can't wait for the rest of the code. */}
        <script dangerouslySetInnerHTML={{ __html: showLoader }} />
        <LangProvider lang={lang}>
          {children}
          <Suspense>
            <Arrivals />
          </Suspense>
          <Toasts position={lang === "fa" ? "bottom-right" : "bottom-left"} mobileOffset={{ bottom: "calc(var(--dock-h) + 0.75rem)" }} dir={dirOf(lang)} />
        </LangProvider>
      </body>
    </html>
  );
}
