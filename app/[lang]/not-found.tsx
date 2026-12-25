import type { Metadata } from "next";
import { StoreFrame } from "@/components/store/frame";
import { NotFound } from "@/components/store/not-found";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: two(await pageLang())("صفحه پیدا نشد", "Page not found"), robots: { index: false } };
}

/** For missing pages outside the shop's own layout, such as in the admin area. */
export default function RootNotFound() {
  return (
    <StoreFrame>
      <NotFound />
    </StoreFrame>
  );
}
