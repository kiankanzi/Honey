"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const ideas = ["Acacia", "Gift", "Breakfast", "Crystals", "Ginger"];

export function SearchPanel() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Search">
          <Search strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side="top" aria-describedby={undefined} className="gap-0 p-0">
        <div className="shell pt-6 pb-10 md:pt-10 md:pb-14">
          <SheetHeader className="p-0">
            <SheetTitle className="text-d3">Search the shop, recipes and journal</SheetTitle>
          </SheetHeader>
          <form
            action="/search"
            role="search"
            className="mt-6 flex gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
              setOpen(false);
              router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
            }}
          >
            <Input name="q" type="search" aria-label="Search" placeholder="Lavender, crêpes, winter" className="h-13" autoFocus />
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>
          <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem]">
            <span className="text-muted-foreground">Try</span>
            {ideas.map((idea) => (
              <Link key={idea} href={`/search?q=${idea}`} onClick={() => setOpen(false)} className="textlink">
                {idea}
              </Link>
            ))}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
