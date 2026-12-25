import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq } from "@/lib/faq";
import { Prose } from "./prose";

export function FaqList({ items, open }: { items: Faq[]; open?: boolean }) {
  return (
    <Accordion type="multiple" defaultValue={open ? items.map((f) => f.q) : []} className="border-t">
      {items.map((f) => (
        <AccordionItem key={f.q} value={f.q}>
          <AccordionTrigger className="py-5 text-lg">{f.q}</AccordionTrigger>
          <AccordionContent>
            <Prose text={f.a} className="max-w-[62ch] text-base!" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
