import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq } from "@/lib/faq";
import { Prose } from "./prose";

/** Questions as cards that open in place. */
export function FaqList({ items, open, className }: { items: Faq[]; open?: boolean; className?: string }) {
  return (
    <Accordion type="multiple" defaultValue={open ? items.map((f) => f.q) : []} className={className}>
      {items.map((f) => (
        <AccordionItem key={f.q} value={f.q}>
          <AccordionTrigger>{f.q}</AccordionTrigger>
          <AccordionContent>
            <Prose text={f.a} className="max-w-[62ch] text-base! leading-[1.9]!" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
