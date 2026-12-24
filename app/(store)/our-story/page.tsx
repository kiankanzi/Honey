import type { Metadata } from "next";
import Link from "next/link";
import { ColourScale } from "@/components/store/colour-scale";
import { Photo } from "@/components/store/photo";
import { Button } from "@/components/ui/button";
import { getCatalog } from "@/lib/data/catalog";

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

export default async function OurStoryPage() {
  // Blends don't come from one landscape, so they're left out here.
  const honeys = (await getCatalog()).filter((p) => p.pfund != null && !/blend/i.test(p.name));
  return (
    <>
      <section className="shell grid gap-x-16 gap-y-8 pt-10 pb-12 md:pt-16 md:pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end">
        <h1 className="max-w-[14ch] text-d1">Honey is a record of a place</h1>
        <p className="max-w-[46ch] text-lg leading-relaxed text-muted-foreground lg:pb-3">
          Bees work within a couple of miles of the hive. Whatever flowers there, in that month, is what ends up in the
          comb. HIVEN exists to get that to you without smoothing it over.
        </p>
      </section>
      <div className="relative aspect-4/3 bg-ivory md:aspect-21/9">
        <Photo src="/images/dawn-tree.webp" alt="First light behind a tree in open country" loading="eager" fetchPriority="high" quality={85} sizes="100vw" />
      </div>

      <section className="section shell grid gap-x-16 gap-y-10 lg:grid-cols-12" aria-labelledby="believe">
        <div className="lg:col-span-7">
          <h2 id="believe" className="text-d2">
            Different is the point
          </h2>
          <div className="mt-6 grid max-w-[58ch] gap-5 text-lg leading-relaxed">
            <p>
              Large packers blend honeys from many places until every jar matches the last. It&rsquo;s a reasonable way to
              fill a supermarket shelf, and it hides everything interesting.
            </p>
            <p>
              We do the opposite. Acacia stays acacia. The late, dark honey from the forest edge is never used to deepen
              something paler. When a batch runs out, it&rsquo;s gone until the bees make another, and the next one will
              be a little different.
            </p>
          </div>
        </div>
        <div className="relative aspect-4/5 overflow-hidden rounded-sm bg-ivory lg:col-span-4 lg:col-start-9">
          <Photo src="/images/jar-glow.webp" alt="Light coming through an open jar of honey" sizes="(min-width: 1024px) 28rem, 100vw" />
        </div>
      </section>

      <section aria-labelledby="bees" className="on-forest">
        <div className="shell grid gap-x-16 gap-y-10 py-14 md:py-24 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-4/3 overflow-hidden rounded-sm lg:col-span-7 lg:aspect-5/4">
            <Photo src="/images/hives.webp" alt="A row of hives with bees at the entrances" sizes="(min-width: 1024px) 50rem, 100vw" />
          </div>
          <div className="lg:col-span-5">
            <h2 id="bees" className="text-d2">
              The bees come first
            </h2>
            <ul className="mt-6 grid gap-5 text-lg leading-relaxed text-muted-foreground">
              <li>
                <strong className="font-medium text-foreground">They eat before we do.</strong> A colony needs its own
                stores to get through winter. We take what&rsquo;s left over, and in a poor year that can be nothing.
              </li>
              <li>
                <strong className="font-medium text-foreground">We move hives rarely.</strong> Bees learn the ground
                around them. Leaving them where they are means they waste less of a short summer.
              </li>
              <li>
                <strong className="font-medium text-foreground">We open the hive when there&rsquo;s a reason.</strong>{" "}
                Every inspection lets the warmth out. Watching the entrance tells you most of what you need.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section shell" aria-labelledby="source">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-12">
          <h2 id="source" className="text-d2 lg:col-span-5">
            One landscape per jar
          </h2>
          <p className="max-w-[56ch] text-lg leading-relaxed text-muted-foreground lg:col-span-6 lg:col-start-7">
            We name a honey after what the bees were mostly working: a stand of acacia, a lavender field, chestnut woods,
            or simply the meadow. Where that puts each one on the colour scale is below.
          </p>
        </div>
        <ColourScale products={honeys} className="mt-10 md:mt-16" />
        <div className="mt-12 grid grid-cols-2 gap-4 md:mt-20 md:gap-6 lg:grid-cols-12">
          <div className="relative col-span-2 aspect-3/2 overflow-hidden rounded-sm bg-ivory lg:col-span-6">
            <Photo src="/images/meadow.webp" alt="Poppies in long meadow grass" sizes="(min-width: 1024px) 42rem, 100vw" />
          </div>
          <div className="relative aspect-3/4 overflow-hidden rounded-sm bg-ivory lg:col-span-3 lg:mt-16">
            <Photo src="/images/bee-flower.webp" alt="A bumblebee on a flower" sizes="(min-width: 1024px) 21rem, 50vw" />
          </div>
          <div className="relative aspect-3/4 overflow-hidden rounded-sm bg-ivory lg:col-span-3 lg:mt-32">
            <Photo src="/images/fir-forest.webp" alt="Fir trees in fog" sizes="(min-width: 1024px) 21rem, 50vw" />
          </div>
        </div>
      </section>

      <section className="bg-ivory" aria-labelledby="standards">
        <div className="shell grid gap-x-16 gap-y-8 py-14 md:py-24 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="standards" className="text-d2">
              Before it gets a label
            </h2>
            <p className="mt-4 max-w-[36ch] text-lg text-muted-foreground">Five things we look at in every batch.</p>
          </div>
          <dl className="border-t border-charcoal/15 lg:col-span-7 lg:col-start-6">
            {standards.map(([name, text]) => (
              <div key={name} className="grid gap-x-8 gap-y-1 border-b border-charcoal/15 py-5 sm:grid-cols-[8rem_minmax(0,1fr)] md:py-6">
                <dt className="text-d4">{name}</dt>
                <dd className="max-w-[56ch] leading-relaxed text-muted-foreground">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell grid gap-x-16 gap-y-8 py-14 md:py-24 lg:grid-cols-2 lg:items-center" aria-labelledby="next">
        <div className="relative aspect-3/2 overflow-hidden rounded-sm bg-ivory">
          <Photo src="/images/lineup.webp" alt="Five HIVEN jars in a row, from pale acacia to dark forest" sizes="(min-width: 1024px) 42rem, 100vw" />
        </div>
        <div>
          <h2 id="next" className="text-d2">
            Taste the difference yourself
          </h2>
          <p className="mt-4 max-w-[44ch] text-lg text-muted-foreground">
            Start at one end of the scale and work along. The one you like best may not be the one you expected.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/shop?sort=colour">Shop by colour</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              {/* A separate document outside the app, so it needs a full page load. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/experience">See the jar in four scenes</a>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
