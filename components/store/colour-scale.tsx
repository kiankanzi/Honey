import { cutoutFor, gradeFor, scaleGradient, scalePosition } from "@/lib/honey";
import { number, two, type Lang } from "@/lib/i18n";
import type { ProductView } from "@/lib/types";
import { Jar } from "./jar";
import { Link } from "./lang";
import { Photo } from "./photo";

/** Every honey standing at its own place on the colour scale. On a phone it runs off the side, to be pushed along. */
export function ColourScale({ lang, products, className }: { lang: Lang; products: ProductView[]; className?: string }) {
  const t = two(lang);
  const honeys = [...products].sort((a, b) => a.pfund! - b.pfund!);
  // A jar needs its own width. Where two readings are close, they move apart just enough.
  const gap = Math.min(15.5, 100 / Math.max(1, honeys.length));
  const at = honeys.map((p) => Math.max(gap / 2, scalePosition(p.pfund!)));
  for (let i = 1; i < at.length; i++) at[i] = Math.max(at[i], at[i - 1] + gap);
  for (let i = at.length - 1, limit = 100 - gap / 2; i >= 0; i--, limit = at[i + 1] - gap) at[i] = Math.min(at[i], limit);
  return (
    <div className={className}>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">
        <div className="min-w-[46rem]">
          <ul className="relative aspect-[5.1]">
            {honeys.map((p, i) => (
              <li key={p.id} data-reveal className="absolute bottom-0 -ms-[6.5%] w-[13%]" style={{ insetInlineStart: `${at[i]}%`, "--i": i } as React.CSSProperties}>
                <Link href={`/shop/${p.slug}`} aria-label={p.name} className="group block">
                  {cutoutFor(p.slug) ? (
                    <Jar src={cutoutFor(p.slug)!} sizes="(min-width: 1024px) 12rem, 6rem" className="transition-transform duration-700 ease-settle group-hover:-translate-y-1.5" />
                  ) : (
                    <span className="relative block aspect-square overflow-hidden rounded-md">
                      <Photo src={p.images[0].src} alt="" sizes="(min-width: 1024px) 12rem, 6rem" />
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <div aria-hidden className="mt-1 h-3 rounded-full" style={{ background: scaleGradient(lang) }} />
          <ul className="relative mt-4 h-20">
            {honeys.map((p, i) => (
              <li key={p.id} className="absolute -ms-[7.5%] w-[15%] text-center" style={{ insetInlineStart: `${at[i]}%` }}>
                <Link href={`/shop/${p.slug}`} className="block underline-offset-4 hover:underline">
                  <span className="block font-bold">{p.short}</span>
                  <span className="mt-1 block text-sm leading-snug text-muted-foreground">
                    {gradeFor(p.pfund!).name[lang]}
                    {t("، ", ", ")}
                    {number(lang, p.pfund!)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
