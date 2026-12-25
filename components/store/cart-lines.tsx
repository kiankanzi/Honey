"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import SwipeRow from "@/components/reactbits/SwipeRow";
import { cart, cartPanel, type CartLine } from "@/lib/cart";
import { MAX_PER_LINE } from "@/lib/site";
import { Photo } from "./photo";
import { LivePrice } from "./price";
import { Quantity } from "./quantity";

/** Takes a line out and offers it straight back. */
function remove({ qty, ...line }: CartLine) {
  cart.remove(line.variantId);
  toast(`Removed ${line.name}, ${line.label}`, { action: { label: "Undo", onClick: () => cart.add(line, qty) } });
}

/** Swipe a line away on a phone, or use its button. `surface` is the colour behind the list. */
export function CartLines({ lines, surface = "var(--popover)" }: { lines: CartLine[]; surface?: string }) {
  return (
    <ul className="divide-y">
      <AnimatePresence initial={false}>
        {lines.map((l) => (
          <motion.li key={l.variantId} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.24 }} className="overflow-hidden">
            <SwipeRow
              label={`${l.name}, ${l.label}`}
              height={l.qty >= l.stock ? 158 : 134}
              radius={0}
              rowColor={surface}
              drawerColor={surface}
              textColor="var(--foreground)"
              actionColor="#9b3524"
              actionWidth={92}
              snapBounce={0}
              actions={[{ id: "remove", label: "Remove", onSelect: () => remove(l) }]}
            >
              <div className="flex h-full w-full gap-4 py-4">
                <Link
                  href={`/shop/${l.slug}`}
                  onClick={() => cartPanel.set(false)}
                  tabIndex={-1}
                  aria-hidden
                  className="relative aspect-4/5 h-[102px] shrink-0 overflow-hidden rounded-[10px_10px_20px_20px] bg-ivory"
                >
                  <Photo src={l.image} alt="" sizes="82px" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col text-base">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/shop/${l.slug}`} onClick={() => cartPanel.set(false)} className="line-clamp-1 font-medium hover:underline">
                        {l.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">{l.label}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(l)}
                      aria-label={`Remove ${l.name}, ${l.label}`}
                      className="-me-2 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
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
                      label={`Quantity of ${l.name}, ${l.label}`}
                    />
                    <LivePrice cents={l.priceCents * l.qty} />
                  </div>
                  {l.qty >= l.stock && <p className="mt-1.5 text-sm text-muted-foreground">That&rsquo;s all we have in stock.</p>}
                </div>
              </div>
            </SwipeRow>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
