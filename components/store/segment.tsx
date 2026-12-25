"use client";

import RubberSegment, { type RubberSegmentProps } from "@/components/reactbits/RubberSegment";
import { cn } from "@/lib/utils";

/** The one segmented control: jar sizes, colour bands, recipe tabs. It takes its colours from where it stands. */
export function Segment({ className, ...props }: RubberSegmentProps & { "aria-label": string }) {
  return (
    <RubberSegment
      trackColor="var(--secondary)"
      thumbColor="var(--primary)"
      textColor="var(--secondary-foreground)"
      activeTextColor="var(--primary-foreground)"
      radius={12}
      inset={4}
      squash={0}
      className={cn("max-w-full", className)}
      {...props}
    />
  );
}
