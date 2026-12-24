import { z } from "zod";

/** Shop settings an administrator can change without a deploy. */
export const defaultSettings = {
  contactEmail: "hello@hiven.example",
  instagram: "",
  pinterest: "",
  facebook: "",
  standardCents: 600,
  expressCents: 1400,
  freeOverCents: 6000,
  /** The line in the footer that says the catalogue is a sample. Turn off when the shop opens. */
  sampleNotice: true,
};
export type Settings = typeof defaultSettings;

const link = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+$/.test(v), "Use a full address starting with https://");
const dollars = z.coerce.number("Enter an amount").min(0, "Enter 0 or more").max(1000, "That looks too high");

export const settingsSchema = z.object({
  contactEmail: z.email("Enter a valid email address"),
  instagram: link,
  pinterest: link,
  facebook: link,
  standard: dollars,
  express: dollars,
  freeOver: dollars,
  sampleNotice: z.literal("on").optional(),
});

export type ShippingMethod = "standard" | "express";

export function shippingOptions(s: Settings, subtotalCents: number) {
  const free = s.freeOverCents > 0 && subtotalCents >= s.freeOverCents;
  return [
    {
      id: "standard" as const,
      label: "Standard",
      detail: "3 to 5 working days once dispatched",
      cents: free ? 0 : s.standardCents,
    },
    {
      id: "express" as const,
      label: "Express",
      detail: "1 to 2 working days once dispatched",
      cents: s.expressCents,
    },
  ];
}
