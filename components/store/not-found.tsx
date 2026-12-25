import { Button } from "@/components/ui/button";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { Link } from "./lang";
import { Photo } from "./photo";

export async function NotFound() {
  const t = two(await pageLang());
  return (
    <div className="shell grid items-center gap-x-16 gap-y-10 pt-8 pb-12 md:pt-14 md:pb-20 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div className="lg:order-1">
        <h1 className="rise max-w-[11ch] text-[clamp(2.75rem,1.4rem+5.6vw,6.5rem)] leading-[1.2] ltr:leading-none">{t("این صفحه کوچ کرده", "This page has swarmed")}</h1>
        <p className="rise mt-5 max-w-[42ch] text-lg text-pretty text-muted-foreground [--i:1]">
          {t("در این نشانی چیزی نیست. شاید جابه‌جا شده، شاید هم یک حرف از پیوند جا افتاده.", "There’s nothing at this address. It may have moved, or the link may be missing a letter.")}
        </p>
        <div className="rise mt-8 flex flex-wrap gap-3 [--i:2]">
          <Button asChild size="lg">
            <Link href="/shop">{t("رفتن به فروشگاه", "Go to the shop")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/find">{t("کدام عسل به شما می‌خورد؟", "Find your honey")}</Link>
          </Button>
        </div>
        <p className="rise mt-7 text-muted-foreground [--i:3]">
          {t("دنبال چیز مشخصی هستید؟ ", "Looking for something in particular? ")}
          <Link href="/search" className="textlink text-foreground">
            {t("در سایت بگردید", "Search the site")}
          </Link>
        </p>
      </div>
      <div className="relative mx-auto aspect-square w-[86%] max-w-[36rem] lg:order-2 lg:w-full">
        <span aria-hidden className="pebble-4 absolute inset-0 translate-x-[-6%] translate-y-[5%] bg-honey" />
        <div className="pebble-2 absolute inset-0 overflow-hidden">
          <Photo src="/images/bee-flower.webp" alt={t("زنبوری روی گلی زرد", "A bumblebee on a yellow flower")} loading="eager" sizes="(min-width: 1024px) 36rem, 86vw" className="settle-in" />
        </div>
      </div>
    </div>
  );
}
