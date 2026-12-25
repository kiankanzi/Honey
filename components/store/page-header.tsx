import { two } from "@/lib/i18n";
import { pageLang } from "@/lib/lang";
import { cn } from "@/lib/utils";
import { Edge } from "./edge";
import { Link } from "./lang";
import { Pair } from "./pair";
import { Photo } from "./photo";

export async function Crumbs({ trail, current, className }: { trail: { href: string; label: string }[]; current: string; className?: string }) {
  const t = two(await pageLang());
  return (
    <nav aria-label={t("جای این صفحه", "Breadcrumb")} className={cn("text-[0.9375rem] text-muted-foreground", className)}>
      <ol className="flex flex-wrap items-center gap-x-2.5">
        {trail.map((l) => (
          <li key={l.href} className="flex items-center gap-x-2.5">
            <Link href={l.href} className="py-1.5 underline-offset-4 transition-colors hover:text-foreground hover:underline">
              {l.label}
            </Link>
            <span aria-hidden className="size-1 rounded-full bg-current opacity-50" />
          </li>
        ))}
        <li aria-current="page" className="text-foreground">
          {current}
        </li>
      </ol>
    </nav>
  );
}

/** A page that opens with words. The introduction stands beside the title, not under it. */
export function PageHeader({ title, children, className }: { title: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("shell grid items-end gap-x-16 gap-y-4 pt-10 pb-10 md:pt-20 md:pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]", className)}>
      <h1 className="max-w-[14ch] text-d1">{title}</h1>
      {children && <div className="max-w-[50ch] text-lg text-pretty text-muted-foreground lg:pb-3">{children}</div>}
    </div>
  );
}

/**
 * A page that opens with a photograph, from edge to edge and up behind the header. The words go where
 * the picture is empty. Pictures are composed for Persian, so in English they're mirrored if `turns`.
 */
export function SceneHeader({
  title,
  children,
  image,
  tall,
  alt,
  tone = "light",
  turns,
  at = "start",
  shape = "swell",
  position,
  className,
}: {
  title: string;
  children?: React.ReactNode;
  image: string;
  /** Another picture for phones, 3 by 4, with room for the words at the top. */
  tall?: string;
  alt: string;
  tone?: "light" | "dark";
  turns?: boolean;
  at?: "start" | "center" | "end";
  shape?: React.ComponentProps<typeof Edge>["shape"];
  /** Classes for the photo: where it's cropped. */
  position?: string;
  className?: string;
}) {
  return (
    <section data-opens={tone === "dark" ? "dark" : undefined} className={cn("relative mt-[calc(var(--header-h)*-1)] flex min-h-[min(44rem,122vw)] overflow-hidden md:min-h-[clamp(30rem,47vw,46rem)]", tone === "dark" && "text-[#fdf6e8]", className)}>
      {tall ? (
        <Pair
          tall={{ src: tall, size: [1080, 1440], sizes: "115vw" }}
          wide={{ src: image, size: [2048, 1152], sizes: "(min-aspect-ratio: 16/9) 100vw, 180vh" }}
          alt={alt}
          quality={85}
          className={cn("settle-in absolute inset-0 size-full object-cover", position, turns && "ltr:md:-scale-x-100")}
        />
      ) : (
        <Photo src={image} alt={alt} loading="eager" fetchPriority="high" quality={85} sizes="(min-aspect-ratio: 3/2) 100vw, 150vh" className={cn("settle-in", position, turns && "ltr:-scale-x-100")} />
      )}
      {tone === "dark" && <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(28_16_10/0.78),rgb(28_16_10/0.25)_55%,rgb(28_16_10/0.45))]" />}
      <div
        className={cn(
          "shell relative z-2 flex flex-col pt-[calc(var(--header-h)+1.75rem)] pb-[clamp(4.5rem,10vw,9rem)] md:pt-[calc(var(--header-h)+3rem)]",
          at === "center" && "items-center text-center",
          at === "end" && "justify-end",
        )}
      >
        <h1 className="max-w-[15ch] text-d1">{title}</h1>
        {children && <div className={cn("mt-3 max-w-[44ch] text-lg text-pretty md:mt-4", tone === "light" && "text-[#4a3017]")}>{children}</div>}
      </div>
      <Edge shape={shape} className="text-background" />
    </section>
  );
}
