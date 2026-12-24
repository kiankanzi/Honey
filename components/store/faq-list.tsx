import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { Faq } from "@/lib/faq";
import { Prose } from "./prose";

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <Accordion type="multiple" className="border-t">
      {items.map((f) => (
        <AccordionItem key={f.q} value={f.q}>
          <AccordionTrigger className="py-5 text-base">{f.q}</AccordionTrigger>
          <AccordionContent>
            <Prose text={f.a} className="max-w-[62ch] text-base!" />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
