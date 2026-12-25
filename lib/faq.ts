import { money } from "./format";
import type { Settings } from "./settings";

export type Faq = {
  q: string;
  a: string;
  /** Other words people search for. Not shown. */
  also?: string;
};

/** Answers use the Markdown subset from components/store/prose.tsx. */
export const faq = (s: Settings): { title: string; items: Faq[] }[] => [
  {
    title: "Orders and payment",
    items: [
      {
        q: "How do I pay?",
        a: "Online payment isn't switched on yet. Checkout reserves your items and gives you an order number, and nothing is charged. We contact you to arrange payment, and nothing ships before that's done.",
      },
      {
        q: "Do I need an account?",
        a: "No. You can order as a guest and keep the link to your confirmation page. With an account you can also see past orders, save products and leave reviews.",
      },
      {
        q: "Can I change or cancel an order?",
        a: "Yes, until it has been packed. [Send us a message](/contact) with your order number.",
      },
    ],
  },
  {
    title: "Shipping",
    items: [
      {
        q: "What does shipping cost?",
        a: `Standard shipping is ${money(s.standardCents)}${s.freeOverCents > 0 ? `, and free on orders of ${money(s.freeOverCents)} or more` : ""}. Express is ${money(s.expressCents)}.`,
      },
      {
        q: "How long does it take?",
        a: "Standard takes 3 to 5 working days once it has been dispatched, and express 1 to 2.",
      },
      {
        q: "Where do you ship?",
        a: "Within the United States for now. Other countries have their own rules on honey, and we'd rather get those right first.",
      },
      {
        q: "What if a jar arrives broken?",
        a: "Take a photo of it and [tell us](/contact) within 14 days. We'll send another or give you your money back, whichever you prefer.",
      },
    ],
  },
  {
    title: "The honey",
    items: [
      {
        q: "My honey has gone solid. Is it still good?",
        a: "Yes. Raw honey sets with time, and some kinds do it within weeks. Stand the closed jar in warm water, no hotter than your hand can bear, until it loosens. [More on why honey sets](/journal/why-honey-sets).",
        also: "crystals crystallised hard sugary thick microwave melt",
      },
      {
        q: "How should I store it?",
        a: "In a cupboard, with the lid on, away from the cooker. It doesn't need a fridge, and cold makes it set faster.",
      },
      {
        q: "Who shouldn't eat it?",
        a: "Honey isn't suitable for babies under 12 months. If you're allergic to pollen, bee stings or bee products, ask a doctor before trying pollen, propolis or raw honeycomb.",
      },
      {
        q: "What does the colour scale mean?",
        a: "It's the Pfund scale, which measures how dark a honey is in millimetres. Paler honeys tend to taste milder and darker ones stronger. It says nothing about quality. [Read more](/journal/what-honey-colour-tells-you).",
      },
    ],
  },
];
