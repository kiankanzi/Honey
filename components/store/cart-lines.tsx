"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { cart, cartPanel, type CartLine } from "@/lib/cart";
import { moneyExact } from "@/lib/format";
import { MAX_PER_LINE } from "@/lib/site";
import { Photo } from "./photo";
import { Quantity } from "./quantity";

export function CartLines({ lines }: { lines: CartLine[] }) {
  return (
    <ul className="divide-y">
      {lines.map((l) => (
        <li key={l.variantId} className="flex gap-4 py-5 first:pt-0">
          <Link
            href={`/shop/${l.slug}`}
            onClick={() => cartPanel.set(false)}
            className="relative aspect-4/5 w-22 shrink-0 overflow-hidden rounded-sm bg-ivory"
          >
            <Photo src={l.image} alt="" sizes="88px" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link href={`/shop/${l.slug}`} onClick={() => cartPanel.set(false)} className="font-medium hover:underline">
                  {l.name}
                </Link>
                <p className="text-sm text-muted-foreground">{l.label}</p>
              </div>
              <button
                type="button"
                onClick={() => cart.remove(l.variantId)}
                aria-label={`Remove ${l.name}, ${l.label}`}
                className="-me-2 -mt-1.5 grid size-9 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-auto flex items-center justify-between gap-3 pt-3">
              <Quantity
                compact
                value={l.qty}
                max={Math.min(l.stock, MAX_PER_LINE)}
                onChange={(n) => cart.setQty(l.variantId, n)}
                label={`Quantity of ${l.name}, ${l.label}`}
              />
              <p className="tabular-nums">{moneyExact(l.priceCents * l.qty)}</p>
            </div>
            {l.qty >= l.stock && <p className="mt-2 text-sm text-muted-foreground">That&rsquo;s all we have in stock.</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
