import type { Both } from "./i18n";

const host =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const site = {
  /** The name in each alphabet, here and beside the logo. */
  name: { fa: "دسترنج", en: "Dastranj" } satisfies Both,
  url: host.replace(/\/$/, ""),
  title: { fa: "دسترنج، عسل خام از روشن تا تیره", en: "Dastranj, raw honey from light to dark" } satisfies Both,
  description: {
    fa: "عسل خام، شانهٔ عسل و فراورده‌های کندو؛ هر عسل با گل و رنگ خودش، از اقاقیای روشن تا عسل تیرهٔ جنگل.",
    en: "Raw honey, honeycomb and hive goods, sold by flower and by colour, from pale acacia to dark forest honey.",
  } satisfies Both,
};

/** Who built the shop. Credited at the bottom of every page. */
export const maker = { name: "ravand.dev", href: "https://ravand.dev", by: { fa: "تولید شده توسط", en: "Powered by" } satisfies Both };

/** The most of one size a single order can hold. */
export const MAX_PER_LINE = 99;

type Item = { href: string; label: Both };

export const mainNav: Item[] = [
  { href: "/shop", label: { fa: "فروشگاه", en: "Shop" } },
  { href: "/find", label: { fa: "کدام عسل؟", en: "Which honey?" } },
  { href: "/our-story", label: { fa: "داستان ما", en: "Our story" } },
  { href: "/recipes", label: { fa: "آشپزی", en: "Recipes" } },
  { href: "/journal", label: { fa: "یادداشت‌ها", en: "Journal" } },
  { href: "/contact", label: { fa: "تماس", en: "Contact" } },
];

export const footerNav: { id: string; title: Both; links: Item[] }[] = [
  {
    id: "shop",
    title: { fa: "فروشگاه", en: "Shop" },
    links: [
      { href: "/shop", label: { fa: "همهٔ محصولات", en: "All products" } },
      { href: "/find", label: { fa: "کدام عسل؟", en: "Which honey?" } },
      { href: "/shop?category=raw-honey", label: { fa: "عسل خام", en: "Raw honey" } },
      { href: "/shop?category=floral-honey", label: { fa: "عسل تک‌گل", en: "Floral honey" } },
      { href: "/shop?category=honeycomb", label: { fa: "شانهٔ عسل", en: "Honeycomb" } },
      { href: "/shop?category=bee-products", label: { fa: "فراورده‌های کندو", en: "Bee products" } },
      { href: "/gift-sets", label: { fa: "بسته‌های هدیه", en: "Gift sets" } },
    ],
  },
  {
    id: "read",
    title: { fa: "خواندنی", en: "Read" },
    links: [
      { href: "/our-story", label: { fa: "داستان ما", en: "Our story" } },
      { href: "/recipes", label: { fa: "آشپزی با عسل", en: "Recipes" } },
      { href: "/journal", label: { fa: "یادداشت‌ها", en: "Journal" } },
      { href: "/experience", label: { fa: "شیشهٔ عسل در چهار پرده", en: "The jar in four scenes" } },
    ],
  },
  {
    id: "help",
    title: { fa: "راهنما", en: "Help" },
    links: [
      { href: "/contact", label: { fa: "تماس با ما", en: "Contact" } },
      { href: "/faq", label: { fa: "پرسش‌ها", en: "Questions" } },
      { href: "/shipping-returns", label: { fa: "ارسال و بازگشت", en: "Shipping and returns" } },
      { href: "/account", label: { fa: "حساب شما", en: "Your account" } },
      { href: "/wishlist", label: { fa: "پسندیده‌ها", en: "Wishlist" } },
    ],
  },
];

export const smallPrint: Item[] = [
  { href: "/privacy", label: { fa: "حریم خصوصی", en: "Privacy" } },
  { href: "/terms", label: { fa: "شرایط", en: "Terms" } },
  { href: "/shipping-returns", label: { fa: "ارسال و بازگشت", en: "Shipping and returns" } },
  { href: "/credits", label: { fa: "منبع عکس‌ها", en: "Photo credits" } },
];
