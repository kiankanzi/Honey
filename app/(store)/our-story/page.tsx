import type { Metadata } from "next";
import Link from "next/link";
import { Blend } from "@/components/store/blend";
import { ColourScale } from "@/components/store/colour-scale";
import { Photo } from "@/components/store/photo";
import { Year } from "@/components/store/year";
import { Button } from "@/components/ui/button";
import { getCatalog } from "@/lib/data/catalog";
import { toYear } from "@/lib/data/story";
import { shortName } from "@/lib/honey";

export const metadata: Metadata = {
  title: "Our story",
  description: "Why we keep each honey separate, how we look after the bees, and what a jar has to pass before it gets a label.",
  alternates: { canonical: "/our-story" },
};

const standards = [
  ["Water", "Measured on every batch. Honey that is too wet can ferment, so it waits or it doesn’t get jarred."],
  ["Heat", "Never more than a warm hive on a hot day. That keeps the smell in and lets the honey set when it wants to."],
  ["Straining", "One coarse mesh, for wax and the odd wing. Pollen stays in."],
  ["Colour", "Read on the Pfund scale and printed on the page for each honey, so you know what you’re getting."],
  ["Taste", "Two people, before the label is chosen. If it doesn’t taste like the name, it gets another name."],
];

const principles = [
  ["They eat before we do", "A colony needs its own stores to get through winter. We take what’s left over, and in a poor year that can be nothing."],
  ["We move hives rarely", "Bees learn the ground around them. Leaving them where they are means they waste less of a short summer."],
  ["We open the hive when there’s a reason", "Every inspection lets the warmth out. Watching the entrance tells you most of what you need."],
];

export default async function OurStoryPage() {
  const catalog = await getCatalog();
  // Blends don't come from one landscape, so they're left out here.
  const honeys = catalog.filter((p) => p.pfund != null && !/blend/i.test(p.name)).sort((a, b) => a.pfund! - b.pfund!);
  return (
    <>
      <section data-opens="dark" className="on-forest relative -mt-(--header-h) flex min-h-[min(88svh,52rem)] items-end overflow-hidden pt-(--header-h)">
        <Photo src="/images/dawn-tree.webp" alt="First light behind a tree in open country" loading="eager" fetchPriority="high" quality={85} sizes="100vw" />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_26_18/0.86),rgb(20_26_18/0.25)_55%,rgb(20_26_18/0.4))]" />
        <div className="shell relative grid gap-x-16 gap-y-5 pt-24 pb-10 md:pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
          <h1 className="max-w-[12ch] text-d1">Honey is a record of a place</h1>
          <p className="max-w-[46ch] text-lg leading-relaxed text-pretty lg:pb-2">
            Bees work within a couple of miles of the hive. Whatever flowers there, in that month, is what ends up in the
            comb. HIVEN exists to get that to you without smoothing it over.
          </p>
        </div>
      </section>

      <section className="shell section" aria-labelledby="believe">
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-2">
          <h2 id="believe" className="text-d2">
            Different is the point
          </h2>
          <div className="grid max-w-[56ch] gap-4 text-lg leading-relaxed text-muted-foreground">
            <p>
              Large packers blend honeys from many places until every jar matches the last. It&rsquo;s a reasonable way to
              fill a supermarket shelf, and it hides everything interesting. Pull the slider to see how.
            </p>
            <p>
              We do the opposite. Acacia stays acacia. When a batch runs out, it&rsquo;s gone until the bees make another,
              and the next one will be a little different.
            </p>
          </div>
        </div>
        <div className="mt-10 md:mt-16">
          <Blend honeys={honeys.map((p) => ({ slug: p.slug, name: shortName(p.name), pfund: p.pfund!, tasting: p.tasting ?? "" }))} />
        </div>
      </section>

      <Year
        seasons={toYear(catalog)}
        title="A year at the hives"
        intro="We name a honey after what the bees were mostly working, so most of our jars are a few weeks of one summer."
      />

      <section aria-labelledby="bees" className="on-forest">
        <div className="shell section grid gap-x-16 gap-y-10 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-4/3 overflow-hidden rounded-2xl lg:col-span-6 lg:aspect-4/5 lg:max-h-[42rem]">
            <Photo src="/images/beekeeper.webp" alt="A beekeeper in a veil brushing out a wooden hive box" sizes="(min-width: 1024px) 42rem, 100vw" />
          </div>
          <div className="lg:col-span-6">
            <h2 id="bees" className="text-d2">
              The bees come first
            </h2>
            <ul className="mt-7 border-t">
              {principles.map(([name, text]) => (
                <li key={name} className="border-b py-5">
                  <h3 className="text-d4">{name}</h3>
                  <p className="mt-1.5 max-w-[54ch] text-lg leading-relaxed text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-ivory" aria-labelledby="standards">
        <div className="shell section grid gap-x-16 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="standards" className="text-d2">
              Before it gets a label
            </h2>
            <p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">Five things we look at in every batch.</p>
          </div>
          <dl className="border-t border-charcoal/15 lg:col-span-7 lg:col-start-6">
            {standards.map(([name, text]) => (
              <div key={name} className="grid gap-x-8 gap-y-1 border-b border-charcoal/15 py-5 sm:grid-cols-[8rem_minmax(0,1fr)] md:py-6">
                <dt className="font-heading text-d4">{name}</dt>
                <dd className="max-w-[56ch] leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell section" aria-labelledby="next">
        <h2 id="next" className="text-d2">
          Taste the difference yourself
        </h2>
        <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">
          Start at one end of the scale and work along. The one you like best may not be the one you expected.
        </p>
        <ColourScale products={honeys} className="mt-9 md:mt-14" />
        <div className="mt-9 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/find">Find your honey</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/experience">See the jar in four scenes</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
