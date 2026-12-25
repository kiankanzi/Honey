import { Button } from "@/components/ui/button";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import styles from "./hero.module.css";
import { Link } from "./lang";
import { Lettering } from "./lettering";
import { Pair } from "./pair";

/**
 * «عسل», written wide the way Persian can be, with honey running out of the stretched stroke into
 * a turquoise bowl. The photo and the word are laid out together in hero.module.css.
 */
export async function HomeHero() {
  const lang = await pageLang();
  const t = two(lang);
  return (
    <section aria-labelledby="hero-title" className={styles.hero}>
      <div className={styles.mirror}>
        <div className={styles.photo}>
          <Pair
            from="40rem"
            alt={t("عسل از بالا در کاسه‌ای فیروزه‌ای می‌ریزد که روی پارچهٔ کتان است", "Honey falling into a turquoise bowl on a linen cloth")}
            tall={{ src: "/images/fa/hero-tall.webp", size: [1536, 2688] }}
            wide={{ src: "/images/fa/hero-wide.webp", size: [2560, 2000] }}
          />
        </div>
        <div className={styles.fall} aria-hidden>
          <div className={styles.strip}>
            <Pair from="40rem" alt="" tall={{ src: "/images/fa/hero-tall-thread.webp", size: [145, 1840] }} wide={{ src: "/images/fa/hero-wide-thread.webp", size: [350, 700] }} />
          </div>
          {lang === "fa" && (
            <svg viewBox="0 0 80 60" className={styles.lip}>
              <path d="M8 0H72C56 3 46 14 43 34C42.4 42 42 50 41.6 60H38.4C38 50 37.6 42 37 34C34 14 24 3 8 0Z" fill="#b8791c" />
              <path d="M30 0H46C42 8 40.6 20 40.4 44C38.6 24 36 8 30 0Z" fill="#e7bd5e" opacity="0.8" />
            </svg>
          )}
          <span className={styles.gleam} />
        </div>
      </div>

      {lang === "fa" && <Lettering word="asal" hidden className={styles.word} />}

      <div className={styles.text}>
        <h1 id="hero-title" className="text-[clamp(1.75rem,7.4vw,2.25rem)] leading-[1.4] ltr:leading-[1.15] sm:text-[4.3vw] sm:leading-[1.35] ltr:sm:text-[5.2vw] ltr:sm:leading-[1.08]">
          {lang === "fa" ? (
            <>
              <span className="sr-only">عسل، </span>همان‌طور که زنبور ساخته
            </>
          ) : (
            "Honey, the way the bees left it"
          )}
        </h1>
        <p className="mt-2 text-base leading-[1.8] text-pretty text-[#4a3017] sm:mt-[1vw] sm:max-w-[min(34ch,42vw)] max-[22rem]:text-[0.9375rem] max-[22rem]:leading-[1.65] sm:text-[clamp(1.0625rem,1.5vw,1.375rem)]">
          {t("شش عسل خام، از روشن تا تیره. هیچ‌کدام با دیگری قاطی نمی‌شود.", "Six raw honeys, from pale to dark. We never blend one into another.")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 max-[22rem]:mt-3 max-[22rem]:gap-y-0 sm:mt-[2vw]">
          <Button asChild size="lg" className="max-sm:h-13 max-[22rem]:h-12 max-sm:px-7">
            <Link href="/shop">{t("خرید عسل", "Shop honey")}</Link>
          </Button>
          <Link href="/our-story" className="textlink py-2 text-base font-medium sm:text-lg">
            {t("داستان ما", "Our story")}
          </Link>
        </div>
      </div>
    </section>
  );
}
