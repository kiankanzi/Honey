import type { Metadata } from "next";
import { NotFound } from "@/components/store/not-found";

export const metadata: Metadata = { title: "Page not found" };

/** Used outside the shop's own pages, for example by the admin. */
export default function RootNotFound() {
  return (
    <main className="flex-1">
      <NotFound />
    </main>
  );
}
