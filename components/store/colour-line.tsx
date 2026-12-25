import { gradeFor, scaleGradient, scalePosition } from "@/lib/honey";
import { number, two, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** A dot in the honey's own colour with the name of its grade. */
export function Grade({ lang, mm, className }: { lang: Lang; mm: number; className?: string }) {
  const grade = gradeFor(mm);
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span aria-hidden className="size-3 shrink-0 rounded-full ring-1 ring-foreground/15" style={{ background: grade.swatch }} />
      {grade.name[lang]}
    </span>
  );
}

/** The whole colour scale with a drop where this honey sits. It starts where the language starts. */
export function ColourLine({ lang, mm, className }: { lang: Lang; mm: number; className?: string }) {
  const t = two(lang);
  const grade = gradeFor(mm);
  return (
    <figure className={className} role="img" aria-label={t(`${grade.name.fa}، ${number(lang, mm)} میلی‌متر روی مقیاس رنگ پفوند`, `${grade.name.en}, ${mm} millimetres on the Pfund colour scale`)}>
      <div className="relative py-1.5">
        <div className="h-3 rounded-full" style={{ background: scaleGradient(lang) }} />
        <span aria-hidden className="absolute top-1/2 -ms-3 size-6 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_2px_8px_rgb(104_66_8/0.5)]" style={{ insetInlineStart: `${scalePosition(mm)}%`, background: grade.swatch }} />
      </div>
      <figcaption aria-hidden className="mt-1.5 flex justify-between text-sm text-muted-foreground">
        <span>{t("روشن", "Light")}</span>
        <span className="font-medium text-foreground">{t(`${grade.name.fa}، ${number(lang, mm)} میلی‌متر`, `${grade.name.en}, ${mm} mm`)}</span>
        <span>{t("تیره", "Dark")}</span>
      </figcaption>
    </figure>
  );
}
