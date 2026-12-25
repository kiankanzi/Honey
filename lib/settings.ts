import { z } from "zod";
import { latinDigits, type Both } from "./i18n";

/** Shop settings an administrator can change without a deploy. */
export const defaultSettings = {
  contactEmail: "hello@dastranj.example",
  instagram: "",
  pinterest: "",
  facebook: "",
  /** Whole toman. The keys that ended in "Cents" were dollars and aren't read any more. */
  standard: 65_000,
  express: 140_000,
  freeOver: 2_000_000,
  /** The line in the footer that says the catalogue is a sample. Turn off when the shop opens. */
  sampleNotice: true,
};
export type Settings = typeof defaultSettings;

const link = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https:\/\/[^\s]+\.[^\s]+$/.test(v), "admin.link");
const toman = z
  .string()
  .transform((v) => Number(latinDigits(v).replace(/[,٬،\s]/g, "")))
  .refine((v) => Number.isInteger(v) && v >= 0 && v <= 100_000_000, "admin.toman");

export const settingsSchema = z.object({
  contactEmail: z.email("bad.email"),
  instagram: link,
  pinterest: link,
  facebook: link,
  standard: toman,
  express: toman,
  freeOver: toman,
  sampleNotice: z.literal("on").optional(),
});

export type ShippingMethod = "standard" | "express";

export function shippingOptions(s: Settings, subtotal: number) {
  const free = s.freeOver > 0 && subtotal >= s.freeOver;
  return [
    {
      id: "standard" as const,
      label: { fa: "ارسال معمولی", en: "Standard" } satisfies Both,
      detail: { fa: "۳ تا ۵ روز کاری بعد از تحویل به پست", en: "3 to 5 working days once dispatched" } satisfies Both,
      cost: free ? 0 : s.standard,
    },
    {
      id: "express" as const,
      label: { fa: "ارسال سریع", en: "Express" } satisfies Both,
      detail: { fa: "۱ تا ۲ روز کاری بعد از تحویل به پست", en: "1 to 2 working days once dispatched" } satisfies Both,
      cost: s.express,
    },
  ];
}
