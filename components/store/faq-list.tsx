import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq } from "@/lib/faq";
import { cn } from "@/lib/utils";
import { Prose } from "./prose";

/** Questions that open in place. The open one rests on a sheet of milk. */
export function FaqList({ items, open, className }: { items: Faq[]; open?: boolean; className?: string }) {
  return (
    <Accordion type="multiple" defaultValue={open ? items.map((f) => f.q) : []} className={cn("gap-1", className)}>
      {items.map((f) => (
        <AccordionItem key={f.q} value={f.q} className="-mx-5 rounded-[2rem] border-0! px-5 transition-colors duration-500 ease-settle data-[state=open]:bg-milk md:-mx-7 md:px-7">
          <AccordionTrigger className="py-4.5 text-lg leading-relaxed font-semibold md:text-xl">{f.q}</AccordionTrigger>
          <AccordionContent className="pb-6">
            <Prose text={f.a} className="max-w-[60ch] text-base! md:text-lg!" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
