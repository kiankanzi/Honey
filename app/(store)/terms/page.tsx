import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";

export const metadata: Metadata = {
  title: "Terms of sale",
  description: "The terms that apply when you order from HIVEN.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <Policy
      title="Terms of sale"
      text={`
These terms apply when you order from this site.

## Orders

Placing an order reserves the items for you. It becomes a sale once we've agreed payment with you and confirmed it. Until then either of us can cancel, and nothing is owed.

If something you ordered turns out not to be available, or was listed at the wrong price by mistake, we'll tell you before taking any payment.

## Prices

Prices are in US dollars. Shipping is shown before you place the order. Sales tax isn't included, and we'll tell you if any applies before you pay.

## The products

Honey is a natural product. Colour, texture and flavour change from batch to batch, and raw honey sets over time. Neither is a fault.

Honey isn't suitable for babies under 12 months. If you're allergic to pollen, bee stings or bee products, ask a doctor before trying pollen, propolis or raw honeycomb. Nothing on this site is medical advice.

## Delivery and returns

See [shipping and returns](/shipping-returns).

## Reviews

Reviews come from people who bought the product. We read each one before it goes up, and leave out anything abusive, unlawful or about something else. We don't remove a review for being negative.

## Your account

Keep your password to yourself, and tell us if you think someone else has used your account.
`}
    />
  );
}
