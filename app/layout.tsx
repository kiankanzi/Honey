import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Sorts_Mill_Goudy } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/lib/site";
import "./globals.css";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
const goudy = Sorts_Mill_Goudy({ variable: "--font-goudy", subsets: ["latin"], weight: "400", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f7f4ec" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hanken.variable} ${goudy.variable}`}>
      <body className="flex min-h-svh flex-col">
        {children}
        <Toaster position="bottom-left" />
      </body>
    </html>
  );
}
