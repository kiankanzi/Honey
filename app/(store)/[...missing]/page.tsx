import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Sends any unknown address to the shop's own 404, with its header and footer. */
export default function Missing() {
  notFound();
}
