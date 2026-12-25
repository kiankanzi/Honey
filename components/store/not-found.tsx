import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Photo } from "./photo";

export function NotFound() {
  return (
    <div className="shell grid gap-x-16 gap-y-10 pt-10 pb-20 md:pt-16 md:pb-28 lg:grid-cols-2 lg:items-center">
      <div>
        <h1 className="max-w-[14ch] text-d1">This page has swarmed</h1>
        <p className="mt-5 max-w-[42ch] text-lg text-muted-foreground">
          There&rsquo;s nothing at this address. It may have moved, or the link may be missing a letter.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/shop">Go to the shop</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/find">Find your honey</Link>
          </Button>
        </div>
        <p className="mt-6 text-muted-foreground">
          Looking for something in particular?{" "}
          <Link href="/search" className="textlink text-foreground">
            Search the site
          </Link>
        </p>
      </div>
      <div className="jar-shape relative aspect-4/3 overflow-hidden bg-ivory">
        <Photo src="/images/bee-flower.webp" alt="A bumblebee on a yellow flower" loading="eager" sizes="(min-width: 1024px) 42rem, 100vw" />
      </div>
    </div>
  );
}
