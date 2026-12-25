"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { wishFrom, wishQuery, type FinderHoney, type Wish } from "@/lib/finder";
import { cutoutFor, gradeFor, roomFor, roomProps, shortName } from "@/lib/honey";
import { money } from "@/lib/format";
import { AddButton } from "./add-button";
import { FinderResults, WishSentence } from "./finder";
import { Jar } from "./jar";

/** The finder with its answer kept in the address, so a result can be sent to someone. */
export function FindPage({ honeys, harvest }: { honeys: FinderHoney[]; harvest: Record<string, string> }) {
  const wish = wishFrom(useSearchParams());
  const set = (w: Wish) => window.history.replaceState(null, "", `/find?${wishQuery(w)}`);
  return (
    <>
      <div className="shell pt-8 pb-14 md:pt-12 md:pb-24">
        <h1 className="mb-5 font-sans text-base font-medium text-muted-foreground">Find your honey</h1>
        <WishSentence wish={wish} onChange={set} className="mb-8 max-w-[34ch] text-[clamp(1.875rem,1.2rem+3.2vw,4.25rem)] leading-[1.32]! md:mb-14" />
        <h2 className="sr-only">What fits</h2>
        <FinderResults honeys={honeys} wish={wish} show={5} />
      </div>
      <section aria-labelledby="compare" className="bg-ivory">
        <div className="shell section">
          <h2 id="compare" className="text-d2">
            Side by side
          </h2>
          <p className="mt-3 max-w-[54ch] text-lg text-muted-foreground">From the palest to the darkest, with what each one tastes of and what we&rsquo;d eat it with.</p>
          <div className="no-scrollbar relative -mx-5 mt-8 overflow-x-auto px-5 md:-mx-8 md:mt-12 md:px-8 xl:mx-0 xl:px-0" tabIndex={0} role="region" aria-labelledby="compare">
            <table className="w-full min-w-[70rem] table-fixed border-collapse text-start">
              <colgroup>
                <col className="w-26" />
                {honeys.map((h) => (
                  <col key={h.card.id} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  <td />
                  {honeys.map(({ card }) => (
                    <th key={card.id} scope="col" className="px-2 pb-4 text-start font-normal">
                      <Link href={`/shop/${card.slug}`} className="group block">
                        <span {...roomProps(roomFor(card))} className="room room-light jar-shape flex aspect-square items-end justify-center overflow-hidden pb-[12%]">
                          <Jar src={cutoutFor(card.slug)!} sizes="10rem" className="w-[66%] transition-transform duration-500 ease-settle group-hover:-translate-y-1.5" />
                        </span>
                        <span className="mt-3 block font-heading text-d4 decoration-1 underline-offset-4 group-hover:underline">{shortName(card.name)}</span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="align-top text-[0.9375rem] leading-snug">
                <Row label="Colour" honeys={honeys}>
                  {(h) => (
                    <span className="flex items-start gap-2">
                      <span aria-hidden className="mt-0.5 size-3.5 shrink-0 rounded-full ring-1 ring-charcoal/20" style={{ background: gradeFor(h.card.pfund!).swatch }} />
                      {gradeFor(h.card.pfund!).name}, {h.card.pfund} mm
                    </span>
                  )}
                </Row>
                <Row label="Tastes of" honeys={honeys}>{(h) => h.card.tasting}</Row>
                <Row label="Good with" honeys={honeys}>{(h) => h.goodWith}</Row>
                <Row label="Pours" honeys={honeys}>{(h) => h.texture}</Row>
                <Row label="Harvest" honeys={honeys}>{(h) => harvest[h.card.slug]}</Row>
                <Row label="Price" honeys={honeys}>{(h) => (h.card.inStock ? `From ${money(h.card.fromCents)}` : "Sold out for now")}</Row>
                <tr>
                  <td />
                  {honeys.map(({ card }) => (
                    <td key={card.id} data-product className="px-2 pt-4">
                      <AddButton product={card} compact variant="outline" size="default" className="w-full" />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}

function Row({ label, honeys, children }: { label: string; honeys: FinderHoney[]; children: (h: FinderHoney) => React.ReactNode }) {
  return (
    <tr className="border-t border-charcoal/15">
      <th scope="row" className="py-3.5 pe-3 text-start font-medium">
        {label}
      </th>
      {honeys.map((h) => (
        <td key={h.card.id} className="px-2 py-3.5">
          {children(h) || <span className="text-muted-foreground">Not recorded</span>}
        </td>
      ))}
    </tr>
  );
}
