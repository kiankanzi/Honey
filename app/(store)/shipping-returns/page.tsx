import type { Metadata } from "next";
import { Policy } from "@/components/store/policy";
import { getSettings } from "@/lib/data/catalog";
import { money } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shipping and returns",
  description: "What shipping costs, how long it takes, and what to do if something isn't right.",
  alternates: { canonical: "/shipping-returns" },
};

export default async function ShippingPage() {
  const s = await getSettings();
  return (
    <Policy
      title="Shipping and returns"
      text={`
## What it costs

- **Standard:** ${money(s.standardCents)}${s.freeOverCents > 0 ? `, or free on orders of ${money(s.freeOverCents)} or more` : ""}. 3 to 5 working days once dispatched.
- **Express:** ${money(s.expressCents)}. 1 to 2 working days once dispatched.

We ship within the United States. Orders go out after payment has been arranged.

## If something arrives broken or wrong

Take a photo and [send us a message](/contact) within 14 days, with your order number. We'll replace it or refund you, whichever you prefer. You don't need to send broken glass back.

## If you change your mind

You can return unopened jars within 30 days of delivery for a refund of what you paid for them. Return postage is yours to cover. Because it's food, we can't take back anything that has been opened.

## Cancelling

You can cancel any time before the order is packed. [Send us a message](/contact) with your order number.
`}
    />
  );
}
