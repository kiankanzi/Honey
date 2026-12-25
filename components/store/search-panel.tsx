"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { plural } from "@/lib/format";
import { searchItems, type SearchItem } from "@/lib/search";

const ideas = ["Acacia", "Gift", "Breakfast", "Crystals", "Ginger"];
const kinds = { product: "In the shop", recipe: "Recipes", article: "Journal" } as const;

let loading: Promise<SearchItem[]> | null = null;
/** Once per visit. A failed request is forgotten, so opening the box again tries again. */
const load = () =>
  (loading ??= fetch("/search/items")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      loading = null;
      throw e;
    }));

export function SearchPanel() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [q, setQ] = useState("");
  const typed = useDeferredValue(q.trim());
  const router = useRouter();
  const found = useMemo(() => (items && typed ? searchItems(items, typed) : []), [items, typed]);
  const shown = (["product", "recipe", "article"] as const).map((kind) => ({
    kind,
    items: found.filter((i) => i.kind === kind).slice(0, kind === "product" ? 4 : 3),
  }));
  const close = () => setOpen(false);

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next && !items) load().then(setItems, () => {});
      }}
    >
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Search">
          <Search strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side="top" aria-describedby={undefined} className="max-h-svh gap-0 overflow-y-auto rounded-b-2xl p-0">
        <div className="shell pt-6 pb-8 md:pt-10 md:pb-12">
          <SheetHeader className="p-0">
            <SheetTitle className="pe-10 text-d3">What are you looking for?</SheetTitle>
          </SheetHeader>
          <form
            action="/search"
            role="search"
            className="mt-5 flex gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              const text = q.trim();
              close();
              router.push(text ? `/search?q=${encodeURIComponent(text)}` : "/search");
            }}
          >
            <Input
              name="q"
              type="search"
              aria-label="Search"
              placeholder="Lavender, crêpes, winter"
              className="h-13"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>
          <p className="mt-4 flex flex-wrap gap-2 text-[0.9375rem]">
            {ideas.map((idea) => (
              <button
                key={idea}
                type="button"
                aria-pressed={typed.toLowerCase() === idea.toLowerCase()}
                onClick={() => setQ(idea)}
                className="h-10 rounded-full bg-ivory px-4 transition-colors hover:bg-accent aria-pressed:bg-forest aria-pressed:text-cream"
              >
                {idea}
              </button>
            ))}
          </p>
          <p role="status" className="sr-only">
            {typed && items ? plural(found.length, "result") : ""}
          </p>
          <AnimatePresence initial={false} mode="popLayout">
            {typed && items && (
              <motion.div
                key={found.length ? "found" : "none"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-7"
              >
                {found.length ? (
                  <div className="grid gap-x-10 gap-y-7 md:grid-cols-3">
                    {shown.map(
                      ({ kind, items: list }) =>
                        list.length > 0 && (
                          <section key={kind} aria-label={kinds[kind]}>
                            <h3 className="font-sans text-[0.9375rem] font-medium text-muted-foreground">{kinds[kind]}</h3>
                            <ul className="mt-2">
                              {list.map((i) => (
                                <li key={i.href}>
                                  <Link href={i.href} onClick={close} className="-mx-2 flex items-center gap-3.5 rounded-lg p-2 transition-colors hover:bg-ivory">
                                    <span className="relative aspect-4/5 w-12 shrink-0 overflow-hidden rounded-[8px_8px_16px_16px] bg-ivory">
                                      {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block text-base leading-snug">{i.title}</span>
                                      <span className="mt-0.5 block text-sm text-muted-foreground">{i.line}</span>
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </section>
                        ),
                    )}
                  </div>
                ) : (
                  <p className="text-lg text-muted-foreground">Nothing matches “{typed}”. Try one word on its own.</p>
                )}
                {found.length > 0 && (
                  <Link href={`/search?q=${encodeURIComponent(typed)}`} onClick={close} className="textlink mt-6 inline-block">
                    See {plural(found.length, "result")} for “{typed}”
                  </Link>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SheetContent>
    </Sheet>
  );
}
