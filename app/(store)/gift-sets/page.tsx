import type { Metadata } from "next";
import Link from "next/link";
import { AddButton } from "@/components/store/add-button";
import { AddPair } from "@/components/store/add-pair";
import { Photo } from "@/components/store/photo";
import { Button } from "@/components/ui/button";
import { toCard } from "@/lib/card";
import { getCatalog } from "@/lib/data/catalog";
import { money } from "@/lib/format";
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

export default async function GiftSetsPage() {
  const catalog = await getCatalog();
  const sets = catalog.filter((p) => p.category.slug === "gift-sets").sort((a, b) => a.rank - b.rank);
  const [lead, ...others] = sets;
  return (
    <>
      <section className="shell grid gap-x-16 gap-y-8 pt-10 pb-14 md:pt-16 md:pb-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div className="max-lg:contents">
          <div>
            <h1 className="max-w-[12ch] text-d1">Gifts that get finished</h1>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-muted-foreground">
              Honey keeps for years, suits almost anyone, and nobody has to find a shelf for it. Pick a boxed set, or put
              two jars together.
            </p>
          </div>
          {lead && (
            <div className="border-t pt-6 max-lg:order-last lg:mt-10">
              <h2 className="text-d3">
                <Link href={`/shop/${lead.slug}`} className="decoration-1 underline-offset-4 hover:underline">
                  {lead.name}
                </Link>
              </h2>
              <p className="mt-2 max-w-[44ch] text-muted-foreground">{lead.summary}</p>
              <Contents items={lead.contents} />
              <div className="mt-6 flex flex-wrap gap-3">
                <AddButton product={toCard(lead)} label={`Add to cart, ${money(lead.fromCents)}`} />
                <Button asChild size="lg" variant="outline">
                  <Link href={`/shop/${lead.slug}`}>See details</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
        {lead && (
          <div className="relative aspect-4/5 overflow-hidden rounded-sm bg-ivory">
            <Photo src={lead.images[0].src} alt={lead.images[0].alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-width: 1024px) 48rem, 100vw" />
          </div>
        )}
      </section>

      {others.map((p, i) => (
        <section key={p.id} aria-labelledby={p.slug} className={i % 2 === 0 ? "bg-ivory" : undefined}>
          <div className="shell grid gap-x-16 gap-y-8 py-14 md:py-24 lg:grid-cols-12 lg:items-center">
            <div className={cn("grid grid-cols-[3fr_2fr] items-end gap-4 md:gap-6 lg:col-span-7", i % 2 === 1 && "lg:order-last")}>
              <div className="relative aspect-4/5 overflow-hidden rounded-sm bg-cream">
                <Photo src={p.images[0].src} alt={p.images[0].alt} sizes="(min-width: 1024px) 28rem, 60vw" />
              </div>
              {p.images[1] && (
                <div className="relative aspect-2/3 overflow-hidden rounded-sm bg-cream">
                  <Photo src={p.images[1].src} alt={p.images[1].alt} sizes="(min-width: 1024px) 19rem, 40vw" />
                </div>
              )}
            </div>
            <div className="lg:col-span-5">
              <h2 id={p.slug} className="text-d2">
                {p.name}
              </h2>
              <p className="mt-4 max-w-[46ch] text-lg leading-relaxed text-muted-foreground">{p.summary}</p>
              <Contents items={p.contents} />
              <div className="mt-7 flex flex-wrap gap-3">
                <AddButton product={toCard(p)} label={`Add to cart, ${money(p.fromCents)}`} />
                <Button asChild size="lg" variant="outline">
                  <Link href={`/shop/${p.slug}`}>See details</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="section shell" aria-labelledby="pairs">
        <h2 id="pairs" className="text-d2">
          Good pairs
        </h2>
        <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">Two things that are better together, in their smallest sizes.</p>
        <ul className="mt-8 border-t md:mt-12">
          {pairs.map((pair) => {
            const products = pair.slugs.flatMap((s) => catalog.filter((p) => p.slug === s));
            if (products.length !== pair.slugs.length) return null;
            return (
              <li key={pair.title} className="grid items-center gap-x-10 gap-y-5 border-b py-6 md:grid-cols-[13rem_minmax(0,1fr)_auto]">
                <div className="flex gap-2">
                  {products.map((p) => (
                    <Link key={p.id} href={`/shop/${p.slug}`} className="relative aspect-4/5 w-24 overflow-hidden rounded-sm bg-ivory">
                      <Photo src={p.images[0].src} alt={p.name} sizes="96px" />
                    </Link>
                  ))}
                </div>
                <div>
                  <h3 className="text-d3">{pair.title}</h3>
                  <p className="mt-1.5 max-w-[56ch] text-muted-foreground">{pair.text}</p>
                </div>
                <AddPair products={products.map(toCard)} />
              </li>
            );
          })}
        </ul>
        <p className="mt-8 max-w-[60ch] text-muted-foreground">
          Sending it straight to someone? Enter their address at checkout and write your message in the parcel note.
        </p>
      </section>
    </>
  );
}

function Contents({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-5 max-w-sm border-t border-charcoal/15">
      {items.map((c) => (
        <li key={c} className="border-b border-charcoal/15 py-2">
          {c}
        </li>
      ))}
    </ul>
  );
}
