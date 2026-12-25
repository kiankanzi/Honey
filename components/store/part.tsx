import { Activity } from "react";
import { cn } from "@/lib/utils";

/**
 * A section below the first screen. The browser lays it out when it comes near, and its buttons are
 * wired up in a turn of their own, so opening a long page costs little more than opening a short one.
 */
export function Part({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <Activity>
      <section className={cn("later", className)} {...props} />
    </Activity>
  );
}
