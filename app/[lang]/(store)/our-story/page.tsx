import { Check, Droplets, Filter, Palette, Thermometer, UtensilsCrossed } from "lucide-react";
import type { Metadata } from "next";
import { Blend } from "@/components/store/blend";
import { ColourScale } from "@/components/store/colour-scale";
import { Go, SectionHead } from "@/components/store/heading";
import { Link } from "@/components/store/lang";
import { PageHeader } from "@/components/store/page-header";
import { Photo } from "@/components/store/photo";
import { Year } from "@/components/store/year";
import { Button } from "@/components/ui/button";
import { Part } from "@/components/store/part";
import { getCatalog } from "@/lib/data/catalog";
import { toYear } from "@/lib/data/story";
import { two, type Both } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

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

/** One for each of the standards above, in the same order. */
const standardIcons = [Droplets, Thermometer, Filter, Palette, UtensilsCrossed];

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
      <PageHeader title={t("عسل نشانی یک جاست", "Honey is a record of a place")} image="/images/dawn-tree.webp" alt={t("نخستین روشنای صبح پشت درختی در دشت", "First light behind a tree in open country")} position="object-[42%_50%]">
        <p>
          {t(
            "زنبور از چند کیلومتری کندو دورتر نمی‌رود. هرچه آن ماه همان‌جا گل داده باشد، در شان می‌نشیند. دسترنج برای این است که همان به دست شما برسد، بی‌آنکه صافش کنیم.",
            "Bees work within a couple of miles of the hive. Whatever flowers there, in that month, is what ends up in the comb. Dastranj exists to get that to you without smoothing it over.",
          )}
        </p>
      </PageHeader>

      <section className="shell section" aria-labelledby="believe">
        <SectionHead id="believe" title={t("خوبی‌اش به فرقش است", "Different is the point")} center>
          <p>
            {t(
              "بسته‌بندهای بزرگ عسل چند جا را قاطی می‌کنند تا همهٔ شیشه‌ها شبیه هم شود. قفسه را پر می‌کند، ولی هرچه جالب بود پنهان می‌شود. خط زیر را بکشید و ببینید.",
              "Large packers blend honeys from many places until every jar matches the last. It fills a shelf, and it hides everything interesting. Pull the slider and see.",
            )}
          </p>
        </SectionHead>
        <Blend honeys={honeys.map((p) => ({ slug: p.slug, name: p.short, pfund: p.pfund!, tasting: p.tasting ?? "" }))} />
        <p className="mx-auto mt-6 max-w-[60ch] text-center text-pretty text-muted-foreground">
          {t(
            "ما برعکس کار می‌کنیم. اقاقیا اقاقیا می‌ماند. وقتی یک برداشت تمام شد، تا برداشت بعدی خبری نیست، و بعدی کمی فرق خواهد داشت.",
            "We do the opposite. Acacia stays acacia. When a batch runs out, it’s gone until the bees make another, and the next one will be a little different.",
          )}
        </p>
      </section>

      <Part className="shell section" aria-labelledby="year">
        <SectionHead id="year" title={t("یک سال کنار کندوها", "A year at the hives")}>
          <p>{t("اسم هر عسل را از گلی می‌گیریم که زنبورها بیشتر رویش بوده‌اند. برای همین بیشتر شیشه‌های ما چند هفته از یک تابستان‌اند.", "We name a honey after what the bees were mostly working, so most of our jars are a few weeks of one summer.")}</p>
        </SectionHead>
        <Year seasons={toYear(lang, catalog)} />
      </Part>

      <Part aria-labelledby="bees" className="shell section">
        <div className="panel grid p-2.5 shadow-floating! lg:grid-cols-2">
          <div className="relative aspect-[1.4] overflow-hidden rounded-md bg-secondary lg:aspect-auto lg:min-h-[32rem]">
            <Photo src="/images/beekeeper.webp" alt={t("زنبورداری با تور روی صورت که جعبهٔ چوبی کندو را تمیز می‌کند", "A beekeeper in a veil brushing out a wooden hive box")} sizes="(min-width: 1024px) 40rem, calc(100vw - 3.25rem)" className="object-[24%_50%]" />
          </div>
          <div className="self-center px-2.5 pt-6 pb-3 lg:px-10 lg:py-10">
            <h2 id="bees" className="underlined text-d2" data-reveal>
              {t("زنبورها مقدم‌اند", "The bees come first")}
            </h2>
            <ul className="mt-6 grid gap-5">
              {principles[lang].map(([name, text]) => (
                <li key={name} className="flex gap-3.5">
                  <span aria-hidden className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-primary">
                    <Check className="size-3.5" strokeWidth={2.75} />
                  </span>
                  <span>
                    <h3 className="text-[1.0625rem] font-bold!">{name}</h3>
                    <p className="mt-0.5 max-w-[50ch] text-pretty text-muted-foreground">{text}</p>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Part>

      <Part className="shell section" aria-labelledby="standards">
        <SectionHead id="standards" title={t("پیش از آنکه برچسب بخورد", "Before it gets a label")} center />
        <ul className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-6 lg:gap-4">
          {standards[lang].map(([name, text], i) => {
            const Icon = standardIcons[i];
            return (
              <li key={name} data-reveal style={{ "--i": i } as React.CSSProperties} className="panel flex gap-4 p-4 last:odd:md:max-lg:col-span-2 md:flex-col md:gap-3 md:p-5 lg:col-span-2 lg:nth-[4]:col-span-3 lg:nth-[5]:col-span-3">
                <span aria-hidden className="tile">
                  <Icon />
                </span>
                <div>
                  <h3 className="text-d4">{name}</h3>
                  <p className="mt-0.5 text-[0.9375rem] leading-relaxed text-pretty text-muted-foreground">{text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Part>

      <Part className="shell section" aria-labelledby="next">
        <SectionHead id="next" title={t("خودتان بچشید", "Taste the difference yourself")}>
          <p>{t("از یک سر خط شروع کنید و جلو بروید. شاید آنی که بیشتر دوست دارید، همانی نباشد که فکرش را می‌کردید.", "Start at one end of the scale and work along. The one you like best may not be the one you expected.")}</p>
        </SectionHead>
        <div className="panel overflow-hidden px-4 pt-7 pb-2 md:px-8 md:pt-10">
          <ColourScale lang={lang} products={honeys} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button asChild size="lg" className="max-sm:w-full">
            <Link href="/find">
              {t("عسل من کدام است؟", "Find your honey")}
              <Go />
            </Link>
          </Button>
          <Link href="/experience" className="textlink py-1.5">
            {t("شیشهٔ عسل در چهار پرده", "See the jar in four scenes")}
          </Link>
        </div>
      </Part>
    </>
  );
}
