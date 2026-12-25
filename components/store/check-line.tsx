import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** One fact with a tick in a small circle. */
export function CheckLine({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <li className={cn("flex items-start gap-2.5 text-[0.9375rem] leading-relaxed", className)}>
      <span aria-hidden className="mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full bg-secondary text-brand">
        <Check className="size-3.5" strokeWidth={2.5} />
      </span>
      <span className="min-w-0">{children}</span>
    </li>
  );
}
