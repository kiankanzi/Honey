import type { Metadata } from "next";
import { Outfit, Playfair_Display } from "next/font/google";
import { preconnect } from "react-dom";
import { Experience } from "@/components/experience/experience";

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "Dastranj — Raw Honey" },
  description: "Dastranj raw honey: never heated or filtered. From the hive, straight to you.",
};

/** The four-scene product story. Full screen, so it stays outside the shop's header and footer. */
export default function ExperiencePage() {
  preconnect("https://images.higgs.ai", { crossOrigin: "anonymous" });
  return <Experience className={`${outfit.variable} ${playfair.variable}`} />;
}
