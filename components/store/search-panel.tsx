"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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
        <Button variant="ghost" className="max-xl:w-11 max-xl:px-0" aria-label={t("جست‌وجو", "Search")}>
          <Search strokeWidth={2} />
          <span className="max-xl:hidden">{t("جست‌وجو", "Search")}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        aria-describedby={undefined}
        className="mx-auto max-h-[calc(100svh-1.5rem)] max-w-2xl gap-0 overflow-y-auto rounded-2xl border! border-border p-0 data-[side=top]:inset-x-3 data-[side=top]:top-3 md:data-[side=top]:top-20"
      >
        <SheetTitle className="sr-only">{t("جست‌وجو", "Search")}</SheetTitle>
        <div className="p-2.5">
          <form
            action={localPath(lang, "/search")}
            role="search"
            className="flex items-center gap-1 rounded-xl ps-3 focus-within:bg-muted"
            onSubmit={(e) => {
              e.preventDefault();
              const text = q.trim();
              close();
              router.push(localPath(lang, text ? `/search?q=${encodeURIComponent(text)}` : "/search"));
            }}
          >
            <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden />
            <input
              name="q"
              type="search"
              aria-label={t("جست‌وجو", "Search")}
              placeholder={t("محصول، دستور آشپزی یا یادداشت", "A product, a recipe or an article")}
              className="h-13 min-w-0 flex-1 bg-transparent px-2 text-lg outline-none placeholder:text-muted-foreground max-sm:text-base"
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <Button type="submit" className="max-sm:hidden">
              {t("بگرد", "Search")}
            </Button>
            <SheetClose asChild>
              <Button variant="ghost" size="icon" aria-label={t("بستن", "Close")}>
                <X strokeWidth={2} />
              </Button>
            </SheetClose>
          </form>
          <p className="mt-2.5 flex flex-wrap gap-2 px-1.5 pb-1.5 text-[0.9375rem]">
            {ideas[lang].map((idea) => (
              <button key={idea} type="button" aria-pressed={fold(typed) === fold(idea)} onClick={() => setQ(idea)} className="choice h-9 border-edge px-3.5 text-sm">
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
                className="mt-2 border-t px-1.5 pt-5 pb-3"
              >
                {found.length ? (
                  <div className="grid gap-x-6 gap-y-6 md:grid-cols-2">
                    {shown.map(
                      ({ kind, items: list }) =>
                        list.length > 0 && (
                          <section key={kind} aria-label={kinds[kind][lang]} className="md:first:row-span-2">
                            <h3 className="px-2 text-sm font-semibold! text-muted-foreground">{kinds[kind][lang]}</h3>
                            <ul className="mt-2">
                              {list.map((i) => (
                                <li key={i.href}>
                                  <Link href={i.href} onClick={close} className="flex items-center gap-3 rounded-xl p-2 transition-colors duration-300 hover:bg-secondary">
                                    <span className="relative size-12 shrink-0 overflow-hidden rounded-[10px] bg-muted">
                                      {i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block text-base leading-snug font-semibold">{i.title}</span>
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
                  <p className="px-2 text-muted-foreground">{t(`چیزی با «${typed}» پیدا نشد. با یک کلمهٔ تنها امتحان کنید.`, `Nothing matches “${typed}”. Try one word on its own.`)}</p>
                )}
                {found.length > 0 && (
                  <Link href={`/search?q=${encodeURIComponent(typed)}`} onClick={close} className="textlink mt-4 inline-block px-2">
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
