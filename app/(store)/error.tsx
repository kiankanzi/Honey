"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function StoreError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="shell pt-16 pb-28 md:pt-24">
      <h1 className="text-d2">This page didn&rsquo;t load</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
        Something failed on our side. Your cart is safe. Try again, and if it keeps happening, tell us what you were
        doing{error.digest && ` and mention code ${error.digest}`}.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/contact">Contact us</Link>
        </Button>
      </div>
    </div>
  );
}
