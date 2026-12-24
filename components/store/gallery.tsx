"use client";

import { useRef, useState } from "react";
import type { ImageRef } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Photo } from "./photo";

/** Swipes on a phone. On a wide screen the first photograph leads and the rest sit under it. */
export function Gallery({ images, name }: { images: ImageRef[]; name: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  if (!images.length) return <div className="relative aspect-4/5"><Photo src="" alt={name} /></div>;

  const go = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="-mx-5 md:mx-0">
      <ul
        ref={track}
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto md:grid md:grid-cols-2 md:gap-4 md:overflow-visible"
      >
        {images.map((image, i) => (
          <li
            key={image.src + i}
            className={cn(
              "relative aspect-4/5 w-full shrink-0 snap-center overflow-hidden bg-ivory md:rounded-sm",
              i === 0 ? "md:col-span-2" : images.length === 2 ? "md:col-span-2 md:aspect-3/2" : "md:aspect-square",
            )}
          >
            <Photo
              src={image.src}
              alt={image.alt}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              quality={85}
              sizes={i === 0 || images.length === 2 ? "(min-width: 1024px) 46rem, 100vw" : "(min-width: 1024px) 23rem, 100vw"}
            />
          </li>
        ))}
      </ul>
      {images.length > 1 && (
        <div className="mt-2 flex justify-center md:hidden">
          {images.map((image, i) => (
            <button key={image.src + i} type="button" aria-label={`Photo ${i + 1} of ${images.length}`} aria-current={i === index} onClick={() => go(i)} className="grid h-9 w-9 place-items-center">
              <span className={cn("h-0.5 w-7 bg-charcoal/25 transition-colors", i === index && "bg-charcoal")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
