import { getImageProps } from "next/image";

type Source = { src: string; size: [number, number]; sizes?: string };

/** One picture for a phone and one for everything wider, loaded first because it's the first thing anyone sees. */
export function Pair({ tall, wide, from = "48rem", alt, quality = 75, className }: { tall: Source; wide: Source; /** The width at which the wide one takes over. */ from?: string; alt: string; quality?: number; className?: string }) {
  const common = { alt, quality, loading: "eager" as const, fetchPriority: "high" as const };
  const { srcSet: phone } = getImageProps({ ...common, src: tall.src, width: tall.size[0], height: tall.size[1], sizes: tall.sizes ?? "125vw" }).props;
  const { srcSet, ...rest } = getImageProps({ ...common, src: wide.src, width: wide.size[0], height: wide.size[1], sizes: wide.sizes ?? "100vw" }).props;
  return (
    <picture>
      <source media={`(width < ${from})`} srcSet={phone} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...rest} srcSet={srcSet} className={className} />
    </picture>
  );
}
