import type { Metadata } from "next";
import Link from "next/link";
import { AddButton } from "@/components/store/add-button";
import { AddPair } from "@/components/store/add-pair";
import { GiftBuilder } from "@/components/store/gift-builder";
import { Jar } from "@/components/store/jar";
import { Photo } from "@/components/store/photo";
import { insideOf } from "@/components/store/seasonal-offer";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { money } from "@/lib/format";
import { cutoutFor, roomFor, roomProps, shortName, type Room } from "@/lib/honey";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Honey gift sets",
  description: "Boxed honey sets, a colour-order tasting set, and pairs that go well together. Add a gift message at checkout.",
  alternates: { canonical: "/gift-sets" },
};

const pairs = [
  {
    slugs: ["chestnut-honey", "raw-honeycomb"],
    title: "For a cheese board",
    text: "Bitter chestnut honey for the blue, a cut of comb for everything else.",
  },
  {
    slugs: ["honey-ginger-blend", "forest-honey"],
    title: "For someone who lives on tea",
    text: "Ginger for the afternoon, dark forest honey for the pot that has gone strong.",
  },
  {
    slugs: ["acacia-honey", "bee-pollen"],
    title: "For breakfast people",
    text: "Mild honey that won’t take over the yogurt, and pollen to scatter on top.",
  },
];

/** The light each set stands in after the first. */
const amber: Room = { wall: "#f4d98e", glow: "#fdf0c6", tone: "light" };
const night: Room = { wall: "#34170f", glow: "#5e2d1c", tone: "dark" };

export default async function GiftSetsPage() {
  const catalog = await getCatalog();
  const sets = catalog.filter((p) => p.category.slug === "gift-sets").sort((a, b) => a.rank - b.rank);
  const honeys = catalog.filter((p) => p.pfund != null && cutoutFor(p.slug)).sort((a, b) => a.pfund! - b.pfund!);
  return (
    <>
      <section data-opens="dark" className="on-forest -mt-(--header-h) pt-(--header-h)">
        <div className="shell pt-8 pb-14 md:pt-12 md:pb-20">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-d1">Gifts that get finished</h1>
            <p className="mx-auto mt-4 max-w-[52ch] text-lg leading-relaxed text-pretty text-muted-foreground">
              Honey keeps for years, suits almost anyone, and nobody has to find a shelf for it. Choose any three jars
              here, or take a set that&rsquo;s already boxed.
            </p>
          </div>
          <GiftBuilder honeys={honeys.map(toCard)} />
        </div>
      </section>

      {sets.map((p, i) => {
        const inside = insideOf(p, catalog);
        const rest = p.contents.slice(inside.length);
        return (
          <section key={p.id} data-product aria-labelledby={p.slug} {...(i > 0 && roomProps(i % 2 ? night : amber))} className={cn(i > 0 && "room room-light [--light-x:30%]", i % 2 === 1 && "[--light-x:70%]")}>
            <div className="shell section grid gap-x-16 gap-y-8 lg:grid-cols-12 lg:items-center">
              <Link href={`/shop/${p.slug}`} tabIndex={-1} aria-hidden className={cn("jar-shape group relative block overflow-hidden bg-ivory", i === 0 ? "aspect-4/3 lg:col-span-7" : "aspect-square sm:aspect-4/3 lg:col-span-6 lg:aspect-square", i % 2 === 1 && "lg:order-last lg:col-start-7")}>
                <Photo src={p.images[0].src} alt="" quality={85} sizes="(min-width: 1024px) 50rem, 100vw" />
              </Link>
              <div className={i === 0 ? "lg:col-span-5" : "lg:col-span-6"}>
                <h2 id={p.slug} className="text-d2">
                  <Link href={`/shop/${p.slug}`} className="decoration-1 underline-offset-4 hover:underline">
                    {p.name}
                  </Link>
                </h2>
                <p className="mt-3 max-w-[46ch] text-lg leading-relaxed text-pretty text-muted-foreground">{p.summary}</p>
                {inside.length > 0 ? (
                  <ul className="mt-7 flex gap-2 sm:gap-4">
                    {inside.map((jar) => (
                      <li key={jar.id} className="w-1/5 max-w-26 min-w-0 flex-1 text-center">
                        <Link href={`/shop/${jar.slug}`} className="group block">
                          <Jar src={cutoutFor(jar.slug) ?? jar.images[0].src} sizes="6.5rem" flies={false} className="transition-transform duration-300 ease-settle group-hover:-translate-y-1.5" />
                          <span className="mt-3 block text-sm leading-tight decoration-1 underline-offset-4 group-hover:underline">{shortName(jar.name)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="mt-6 max-w-sm border-t">
                    {p.contents.map((c) => (
                      <li key={c} className="border-b py-2">
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
                {inside.length > 0 && rest.length > 0 && (
                  <p className="mt-4 text-muted-foreground">With {rest.map((c) => c.charAt(0).toLowerCase() + c.slice(1)).join(", ")}</p>
                )}
                <AddButton product={toCard(p)} label={`Add to cart, ${money(p.fromCents)}`} className="mt-7" />
              </div>
            </div>
          </section>
        );
      })}

      <section aria-labelledby="pairs">
        <div className="shell section">
          <h2 id="pairs" className="text-d2">
            Good pairs
          </h2>
          <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">Two things that are better together, in their smallest sizes.</p>
          <ul className="mt-8 border-t border-charcoal/15 md:mt-12">
            {pairs.map((pair) => {
              const products = pair.slugs.flatMap((s) => catalog.filter((p) => p.slug === s));
              if (products.length !== pair.slugs.length) return null;
              return (
                <li key={pair.title} data-product className="grid items-center gap-x-12 gap-y-5 border-b border-charcoal/15 py-6 md:grid-cols-[17rem_minmax(0,1fr)_auto]">
                  <div className="flex gap-3">
                    {products.map((p) => {
                      const cutout = cutoutFor(p.slug);
                      return (
                        <Link
                          key={p.id}
                          href={`/shop/${p.slug}`}
                          {...(cutout && roomProps(roomFor(p)))}
                          className={cn("group relative flex aspect-square w-32 items-end justify-center overflow-hidden rounded-[12px_12px_32px_32px]", cutout ? "room room-light pb-3" : "bg-cream")}
                        >
                          {cutout ? (
                            <Jar src={cutout} alt={p.name} sizes="6rem" className="w-[64%] transition-transform duration-300 ease-settle group-hover:-translate-y-1.5" />
                          ) : (
                            <Photo src={p.images[0].src} alt={p.name} sizes="128px" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                  <div>
                    <h3 className="text-d3">{pair.title}</h3>
                    <p className="mt-1.5 max-w-[52ch] leading-relaxed text-muted-foreground">{pair.text}</p>
                  </div>
                  <AddPair products={products.map(toCard)} />
                </li>
              );
            })}
          </ul>
          <p className="mt-8 max-w-[60ch] text-muted-foreground">
            Sending it straight to someone? Enter their address at checkout and write your message in the parcel note.
          </p>
        </div>
      </section>
    </>
  );
}
