import type { Metadata, Viewport } from "next";
import { shareImage } from "@/lib/meta";
import { site } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  openGraph: { siteName: site.name.en, type: "website", locale: "en_GB", images: [shareImage("en")] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f7f4ec" };

/** The four-scene story is its own document: English, left to right, without the shop around it. */
export default function ExperienceLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body className="flex min-h-svh flex-col">{children}</body>
    </html>
  );
}
