import { Button } from "@/components/ui/button";
import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { Go } from "./heading";
import { Link } from "./lang";
import { Photo } from "./photo";

export async function NotFound() {
  const t = two(await pageLang());
  return (
    <div className="shell py-6 md:py-12">
      <div className="panel mx-auto grid max-w-5xl p-2.5 shadow-floating! lg:grid-cols-2">
        <div className="relative aspect-[1.7] overflow-hidden rounded-md bg-secondary lg:order-last lg:aspect-auto lg:min-h-[28rem]">
          <Photo src="/images/bee-flower.webp" alt={t("زنبوری روی گلی زرد", "A bumblebee on a yellow flower")} loading="eager" sizes="(min-width: 1024px) 30rem, calc(100vw - 3.25rem)" />
        </div>
        <div className="self-center px-3 pt-6 pb-4 sm:px-8 lg:px-10 lg:py-10">
          <h1 className="rise underlined text-d2">{t("این صفحه کوچ کرده", "This page has swarmed")}</h1>
          <p className="rise mt-4 max-w-[42ch] text-pretty text-muted-foreground [--i:1]">
            {t("در این نشانی چیزی نیست. شاید جابه‌جا شده، شاید هم یک حرف از پیوند جا افتاده.", "There’s nothing at this address. It may have moved, or the link may be missing a letter.")}
          </p>
          <div className="rise mt-6 flex flex-wrap gap-2.5 [--i:2]">
            <Button asChild size="lg" className="max-sm:w-full">
              <Link href="/shop">
                {t("رفتن به فروشگاه", "Go to the shop")}
                <Go />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="max-sm:w-full">
              <Link href="/find">{t("کدام عسل؟", "Find your honey")}</Link>
            </Button>
          </div>
          <p className="rise mt-5 text-[0.9375rem] text-muted-foreground [--i:3]">
            {t("دنبال چیز مشخصی هستید؟ ", "Looking for something in particular? ")}
            <Link href="/search" className="textlink text-foreground">
              {t("در سایت بگردید", "Search the site")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
