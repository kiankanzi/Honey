import type { Metadata } from "next";
import { Blend } from "@/components/store/blend";
import { ColourScale } from "@/components/store/colour-scale";
import { Edge } from "@/components/store/edge";
import { Link } from "@/components/store/lang";
import { SceneHeader } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { Year } from "@/components/store/year";
import { Button } from "@/components/ui/button";
import { getCatalog } from "@/lib/data/catalog";
import { toYear } from "@/lib/data/story";
import { two, type Both } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const t = two(lang);
  return pageMeta(
    lang,
    "/our-story",
    t("داستان ما", "Our story"),
    t("چرا هر عسل را جدا نگه می‌داریم، با زنبورها چطور کار می‌کنیم و هر شیشه پیش از برچسب خوردن از چه می‌گذرد.", "Why we keep each honey separate, how we look after the bees, and what a jar has to pass before it gets a label."),
  );
}

const standards: Both<[string, string][]> = {
  fa: [
    ["آب", "هر بار اندازه می‌گیریم. عسلی که آبش زیاد باشد ترش می‌کند، پس یا صبر می‌کنیم یا در شیشه نمی‌رود."],
    ["گرما", "هیچ‌وقت بیشتر از گرمای کندو در یک روز داغ. این‌طور عطرش می‌ماند و هر وقت خواست شکرک می‌زند."],
    ["صافی", "یک صافی درشت، برای موم و گاهی یک بال. گرده سر جایش می‌ماند."],
    ["رنگ", "با مقیاس پفوند می‌خوانیم و در صفحهٔ هر عسل می‌نویسیم تا بدانید چه می‌خرید."],
    ["مزه", "دو نفر، پیش از انتخاب برچسب. اگر مزهٔ اسمش را ندهد، اسم دیگری می‌گیرد."],
  ],
  en: [
    ["Water", "Measured on every batch. Honey that is too wet can ferment, so it waits or it doesn’t get jarred."],
    ["Heat", "Never more than a warm hive on a hot day. That keeps the smell in and lets the honey set when it wants to."],
    ["Straining", "One coarse mesh, for wax and the odd wing. Pollen stays in."],
    ["Colour", "Read on the Pfund scale and printed on the page for each honey, so you know what you’re getting."],
    ["Taste", "Two people, before the label is chosen. If it doesn’t taste like the name, it gets another name."],
  ],
};

const principles: Both<[string, string][]> = {
  fa: [
    ["اول آن‌ها می‌خورند", "کندو برای گذراندن زمستان به ذخیرهٔ خودش نیاز دارد. ما اضافه‌اش را برمی‌داریم، و در سال بد شاید هیچ."],
    ["کندو را کم جابه‌جا می‌کنیم", "زنبور زمینِ دورش را یاد می‌گیرد. اگر سر جایش بماند، کمتر از تابستان کوتاه را هدر می‌دهد."],
    ["بی‌دلیل درِ کندو را باز نمی‌کنیم", "هر سر زدن گرما را بیرون می‌برد. تماشای دهانهٔ کندو بیشتر چیزها را نشان می‌دهد."],
  ],
  en: [
    ["They eat before we do", "A colony needs its own stores to get through winter. We take what’s left over, and in a poor year that can be nothing."],
    ["We move hives rarely", "Bees learn the ground around them. Leaving them where they are means they waste less of a short summer."],
    ["We open the hive when there’s a reason", "Every inspection lets the warmth out. Watching the entrance tells you most of what you need."],
  ],
};

export default async function OurStoryPage() {
  const lang = await pageLang();
  const t = two(lang);
  const catalog = await getCatalog(lang);
  // Blends don't come from one landscape, so they're left out here.
  const honeys = catalog.filter((p) => p.pfund != null && !/blend/i.test(p.names.en) && !/ترکیب|عسل و /.test(p.names.fa)).sort((a, b) => a.pfund! - b.pfund!);
  return (
    <>
      <SceneHeader
        title={t("عسل نشانی یک جاست", "Honey is a record of a place")}
        image="/images/dawn-tree.webp"
        alt={t("نخستین روشنای صبح پشت درختی در دشت", "First light behind a tree in open country")}
        tone="dark"
        at="end"
        shape="lean"
        position="object-[42%_50%] rtl:-scale-x-100"
        className="min-h-[min(46rem,150vw)]! md:min-h-[min(100svh,60rem)]! [&_h1]:max-w-[11ch] [&_h1]:lg:text-[clamp(4rem,7.4vw,7.5rem)] [&_h1]:lg:leading-[1.16]"
      >
        <p>
          {t(
            "زنبور از چند کیلومتری کندو دورتر نمی‌رود. هرچه آن ماه همان‌جا گل داده باشد، در شان می‌نشیند. هایون برای این است که همان به دست شما برسد، بی‌آنکه صافش کنیم.",
            "Bees work within a couple of miles of the hive. Whatever flowers there, in that month, is what ends up in the comb. HIVEN exists to get that to you without smoothing it over.",
          )}
        </p>
      </SceneHeader>

      <section className="shell pt-14 pb-[clamp(5rem,10vw,10rem)] md:pt-24" aria-labelledby="believe">
        <div className="mx-auto max-w-3xl text-center" data-reveal>
          <h2 id="believe" className="text-d1">
            {t("خوبی‌اش به فرقش است", "Different is the point")}
          </h2>
          <p className="mt-5 text-lg text-pretty text-muted-foreground md:text-xl md:leading-[1.9]">
            {t(
              "بسته‌بندهای بزرگ عسل چند جا را قاطی می‌کنند تا همهٔ شیشه‌ها شبیه هم شود. قفسه را پر می‌کند، ولی هرچه جالب بود پنهان می‌شود. نخ عسل را بکشید و ببینید.",
              "Large packers blend honeys from many places until every jar matches the last. It fills a shelf, and it hides everything interesting. Pull the thread and see.",
            )}
          </p>
        </div>
        <div className="mt-10 md:mt-6">
          <Blend honeys={honeys.map((p) => ({ slug: p.slug, name: p.short, pfund: p.pfund!, tasting: p.tasting ?? "" }))} />
        </div>
        <p className="mx-auto mt-6 max-w-[56ch] text-center text-pretty text-muted-foreground">
          {t(
            "ما برعکس کار می‌کنیم. اقاقیا اقاقیا می‌ماند. وقتی یک برداشت تمام شد، تا برداشت بعدی خبری نیست، و بعدی کمی فرق خواهد داشت.",
            "We do the opposite. Acacia stays acacia. When a batch runs out, it’s gone until the bees make another, and the next one will be a little different.",
          )}
        </p>
      </section>

      <Year
        seasons={toYear(lang, catalog)}
        title={t("یک سال کنار کندوها", "A year at the hives")}
        intro={t("اسم هر عسل را از گلی می‌گیریم که زنبورها بیشتر رویش بوده‌اند. برای همین بیشتر شیشه‌های ما چند هفته از یک تابستان‌اند.", "We name a honey after what the bees were mostly working, so most of our jars are a few weeks of one summer.")}
      />

      <section aria-labelledby="bees" className="on-glaze relative pt-10 pb-[clamp(7rem,14vw,14rem)] md:pt-20">
        <div className="shell grid items-center gap-y-12 lg:min-h-[46rem] lg:grid-cols-2">
          <div className="-ms-5 aspect-[1.05] w-[96%] overflow-hidden rounded-e-[46vw] bg-glaze-deep md:-ms-8 lg:absolute lg:inset-y-10 lg:start-0 lg:ms-0 lg:aspect-auto lg:w-[47vw] lg:rounded-e-[26vw] lg:bottom-[clamp(5rem,11vw,11rem)]">
            <div className="relative size-full overflow-hidden">
              <Photo src="/images/beekeeper.webp" alt={t("زنبورداری با تور روی صورت که جعبهٔ چوبی کندو را تمیز می‌کند", "A beekeeper in a veil brushing out a wooden hive box")} sizes="(min-width: 1024px) 47vw, 96vw" className="drift object-[24%_50%] [--drift:3%]" />
            </div>
          </div>
          <div className="lg:col-start-2 lg:ps-10">
            <h2 id="bees" className="text-d2" data-reveal>
              {t("زنبورها مقدم‌اند", "The bees come first")}
            </h2>
            <ul className="mt-8 grid gap-9 md:mt-12 md:gap-12">
              {principles[lang].map(([name, text], i) => (
                <li key={name} data-reveal className={cn(i === 1 && "lg:ms-14", i === 2 && "lg:ms-28")}>
                  <h3 className="text-d3 text-honey">{name}</h3>
                  <p className="mt-1.5 max-w-[46ch] text-lg text-pretty text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Edge shape="bowl" className="text-cream" />
      </section>

      <section className="shell pt-10 pb-[clamp(5rem,10vw,10rem)] md:pt-16" aria-labelledby="standards">
        <h2 id="standards" className="max-w-[18ch] text-d2" data-reveal>
          {t("پیش از آنکه برچسب بخورد", "Before it gets a label")}
        </h2>
        <dl className="mt-8 md:mt-12">
          {standards[lang].map(([name, text]) => (
            <div key={name} data-reveal className="group grid items-center gap-x-14 gap-y-1 py-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-3">
              <dt className="heading text-d1 text-amber-ink transition-transform duration-700 ease-settle md:text-end lg:text-[clamp(4rem,7vw,7rem)] lg:leading-[1.25] md:rtl:group-hover:-translate-x-3 md:ltr:group-hover:translate-x-3">{name}</dt>
              <dd className="max-w-[48ch] text-lg text-pretty text-muted-foreground transition-colors duration-500 group-hover:text-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="into-footer relative bg-wax pt-8 pb-[clamp(9rem,17vw,16rem)] md:pt-12" aria-labelledby="next">
        <Edge at="top" shape="swell" className="text-wax" />
        <div className="shell">
          <div className="grid items-end gap-x-16 gap-y-4 lg:grid-cols-2">
            <h2 id="next" className="text-d2">
              {t("خودتان بچشید", "Taste the difference yourself")}
            </h2>
            <p className="max-w-[50ch] text-lg text-pretty text-muted-foreground lg:justify-self-end">
              {t("از یک سر خط شروع کنید و جلو بروید. شاید آنی که بیشتر دوست دارید، همانی نباشد که فکرش را می‌کردید.", "Start at one end of the scale and work along. The one you like best may not be the one you expected.")}
            </p>
          </div>
          <ColourScale lang={lang} products={honeys} className="mt-10 md:mt-16" />
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Button asChild size="lg">
              <Link href="/find">{t("عسل من کدام است؟", "Find your honey")}</Link>
            </Button>
            <Link href="/experience" className="textlink py-1.5 text-lg">
              {t("شیشهٔ عسل در چهار پرده", "See the jar in four scenes")}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
