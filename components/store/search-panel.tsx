"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { count } from "@/lib/format";
import { localPath, type Both } from "@/lib/i18n";
import { fold, searchItems, type SearchItem } from "@/lib/search";
import { Link, useLang, useTwo } from "./lang";
import { settle } from "./motion";

const ideas: Both<string[]> = {
  fa: ["اقاقیا", "هدیه", "صبحانه", "شکرک", "زنجبیل"],
  en: ["Acacia", "Gift", "Breakfast", "Crystals", "Ginger"],
};
const kinds: Record<SearchItem["kind"], Both> = {
  product: { fa: "در فروشگاه", en: "In the shop" },
  recipe: { fa: "آشپزی", en: "Recipes" },
  article: { fa: "یادداشت‌ها", en: "Journal" },
};

let loading: Promise<SearchItem[]> | null = null;
/** Once per visit. A failed request is forgotten, so opening the box again tries again. */
const load = (address: string) =>
  (loading ??= fetch(address)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      loading = null;
      throw e;
    }));

export function SearchPanel() {
  const lang = useLang();
  const t = useTwo();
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
        if (next && !items) load(localPath(lang, "/search/items")).then(setItems, () => {});
      }}
    >
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("جست‌وجو", "Search")}>
          <Search strokeWidth={1.5} />
        </Button>
      </SheetTrigger>
      <SheetContent side="top" aria-describedby={undefined} className="max-h-svh gap-0 overflow-y-auto rounded-b-[2.5rem] bg-cream p-0 lg:rounded-b-[4rem]">
        <div className="shell pt-6 pb-8 md:pt-10 md:pb-12">
          <SheetHeader className="p-0">
            <SheetTitle className="pe-12 text-d2">{t("دنبال چه می‌گردید؟", "What are you looking for?")}</SheetTitle>
          </SheetHeader>
          <form
            action={localPath(lang, "/search")}
            role="search"
            className="mt-6 flex items-center rounded-full bg-milk p-1.5 ring-1 ring-input focus-within:ring-2 focus-within:ring-ring"
            onSubmit={(e) => {
              e.preventDefault();
              const text = q.trim();
              close();
              router.push(localPath(lang, text ? `/search?q=${encodeURIComponent(text)}` : "/search"));
            }}
          >
            <input
              name="q"
              type="search"
              aria-label={t("جست‌وجو", "Search")}
              placeholder={t("اسطوخودوس، پنکیک، زمستان", "Lavender, crêpes, winter")}
              className="h-13 min-w-0 flex-1 bg-transparent px-5 text-lg outline-none placeholder:text-muted-foreground"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <Button type="submit" className="h-13 px-7">
              {t("بگرد", "Search")}
            </Button>
          </form>
          <p className="mt-4 flex flex-wrap gap-2 text-[0.9375rem]">
            {ideas[lang].map((idea) => (
              <button
                key={idea}
                type="button"
                aria-pressed={fold(typed) === fold(idea)}
                onClick={() => setQ(idea)}
                className="h-10 rounded-full bg-muted px-4.5 transition-colors duration-300 hover:bg-accent aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                {idea}
              </button>
            ))}
          </p>
          <p role="status" className="sr-only">
            {typed && items ? count(lang, found.length, "نتیجه", "result") : ""}
          </p>
          <AnimatePresence initial={false} mode="popLayout">
            {typed && items && (
              <motion.div
                key={found.length ? "found" : "none"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: settle }}
                className="mt-9"
              >
                {found.length ? (
                  <div className="grid gap-x-10 gap-y-7 md:grid-cols-3">
                    {shown.map(
                      ({ kind, items: list }) =>
                        list.length > 0 && (
                          <section key={kind} aria-label={kinds[kind][lang]}>
                            <h3 className="font-sans text-[0.9375rem] font-medium text-muted-foreground">{kinds[kind][lang]}</h3>
                            <ul className="mt-2">
                              {list.map((i) => (
                                <li key={i.href}>
                                  <Link href={i.href} onClick={close} className="-mx-2 flex items-center gap-3.5 rounded-2xl p-2 transition-colors duration-300 hover:bg-muted">
                                    <span className="relative aspect-4/5 w-12 shrink-0 overflow-hidden rounded-[10px_10px_22px_22px] bg-muted">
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
                  <p className="text-lg text-muted-foreground">{t(`چیزی با «${typed}» پیدا نشد. با یک کلمهٔ تنها امتحان کنید.`, `Nothing matches “${typed}”. Try one word on its own.`)}</p>
                )}
                {found.length > 0 && (
                  <Link href={`/search?q=${encodeURIComponent(typed)}`} onClick={close} className="textlink mt-6 inline-block">
                    {t(`دیدن ${count(lang, found.length, "نتیجه", "result")} برای «${typed}»`, `See ${count(lang, found.length, "نتیجه", "result")} for “${typed}”`)}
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
