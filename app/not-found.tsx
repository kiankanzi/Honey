import type { Metadata } from "next";
import { StoreFrame } from "@/components/store/frame";
import { NotFound } from "@/components/store/not-found";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Every address that matches no page. */
export default function RootNotFound() {
  return (
    <StoreFrame>
      <NotFound />
    </StoreFrame>
  );
}
