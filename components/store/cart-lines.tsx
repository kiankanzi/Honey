"use client";

import { X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import SwipeRow from "@/components/reactbits/SwipeRow";
import { cart, cartPanel, type CartLine } from "@/lib/cart";
import { MAX_PER_LINE } from "@/lib/site";
import { toast } from "@/lib/toast";
import { Link, useLang, useTwo } from "./lang";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { Quantity } from "./quantity";

/** Swipe a line away on a phone, or use its button. `surface` is the colour behind the list. */
export function CartLines({ lines, surface = "var(--popover)" }: { lines: CartLine[]; surface?: string }) {
  const lang = useLang();
  const t = useTwo();
  /** Takes a line out and offers it straight back. */
  const remove = ({ qty, ...line }: CartLine) => {
    cart.remove(line.variantId);
    toast(t(`${line.name.fa} از سبد برداشته شد`, `Removed ${line.name.en}, ${line.label.en}`), {
      action: { label: t("برگردان", "Undo"), onClick: () => cart.add(line, qty) },
    });
  };
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)]">
      <AnimatePresence initial={false}>
        {lines.map((l) => (
          <m.li key={l.variantId} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24 }} className="overflow-hidden not-last:border-b">
            <SwipeRow
              direction={lang === "fa" ? "right" : "left"}
              label={t(`${l.name.fa}، ${l.label.fa}`, `${l.name.en}, ${l.label.en}`)}
              height={l.qty >= l.stock ? 166 : 140}
              radius={0}
              rowColor={surface}
              drawerColor={surface}
              textColor="var(--foreground)"
              actionColor="#a3301c"
              actionWidth={92}
              snapBounce={0}
              actions={[{ id: "remove", label: t("حذف", "Remove"), onSelect: () => remove(l) }]}
            >
              <div className="flex h-full w-full gap-4 py-4">
                <Link
                  href={`/shop/${l.slug}`}
                  onClick={() => cartPanel.set(false)}
                  tabIndex={-1}
                  aria-hidden
                  className="relative size-[102px] shrink-0 overflow-hidden rounded-lg bg-secondary"
                >
                  <Photo src={l.image} alt="" sizes="102px" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col text-base">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/shop/${l.slug}`} onClick={() => cartPanel.set(false)} className="line-clamp-1 font-bold underline-offset-4 hover:underline">
                        {l.name[lang]}
                      </Link>
                      <p className="text-sm text-muted-foreground">{l.label[lang]}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(l)}
                      aria-label={t(`حذف ${l.name.fa}، ${l.label.fa}`, `Remove ${l.name.en}, ${l.label.en}`)}
                      className="-me-2 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-[10px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <Quantity
                      compact
                      value={l.qty}
                      max={Math.min(l.stock, MAX_PER_LINE)}
                      onChange={(n) => cart.setQty(l.variantId, n)}
                      label={t(`تعداد ${l.name.fa}، ${l.label.fa}`, `Quantity of ${l.name.en}, ${l.label.en}`)}
                    />
                    <LivePrice toman={l.price * l.qty} className="font-extrabold" />
                  </div>
                  {l.qty >= l.stock && <p className="mt-1.5 text-sm text-muted-foreground">{t("همین تعداد را داریم.", "That’s all we have in stock.")}</p>}
                </div>
              </div>
            </SwipeRow>
          </m.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
