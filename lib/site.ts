const host =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const site = {
  name: "HIVEN",
  url: host.replace(/\/$/, ""),
  title: "HIVEN, raw honey from light to dark",
  description:
    "Raw honey, honeycomb and hive goods, sold by flower and by colour, from pale acacia to dark forest honey.",
};

/** Countries the checkout accepts. Add to this list once shipping there is arranged. */
export const shipsTo = ["United States"] as const;

/** The most of one size a single order can hold. */
export const MAX_PER_LINE = 99;

export const mainNav = [
  { href: "/shop", label: "Shop" },
  { href: "/find", label: "Find yours" },
  { href: "/our-story", label: "Our story" },
  { href: "/recipes", label: "Recipes" },
  { href: "/journal", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export const footerNav = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      { href: "/find", label: "Find your honey" },
      { href: "/shop?category=raw-honey", label: "Raw honey" },
      { href: "/shop?category=floral-honey", label: "Floral honey" },
      { href: "/shop?category=honeycomb", label: "Honeycomb" },
      { href: "/shop?category=bee-products", label: "Bee products" },
      { href: "/gift-sets", label: "Gift sets" },
    ],
  },
  {
    title: "Read",
    links: [
      { href: "/our-story", label: "Our story" },
      { href: "/recipes", label: "Recipes" },
      { href: "/journal", label: "Journal" },
      { href: "/experience", label: "The jar in four scenes" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/faq", label: "Questions" },
      { href: "/shipping-returns", label: "Shipping and returns" },
      { href: "/account", label: "Your account" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
];
