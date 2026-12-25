"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Fills its parent, which must be positioned and have an aspect ratio, so nothing shifts on load.
 * If the file is missing the parent keeps its shape and shows a quiet tint.
 */
export function Photo({
  className,
  alt,
  ...props
}: Omit<ImageProps, "fill" | "width" | "height" | "onError">) {
  const [failed, setFailed] = useState(false);
  if (failed || !props.src)
    return (
      <span
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className="absolute inset-0 grid place-items-center bg-muted p-4 text-center text-sm text-muted-foreground"
      >
        {alt}
      </span>
    );
  return (
    <Image
      fill
      alt={alt}
      className={cn("object-cover", className)}
      onError={() => setFailed(true)}
      {...props}
    />
  );
}
