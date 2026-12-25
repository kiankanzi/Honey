import type { categories, products, variants } from "../schema";

type Category = typeof categories.$inferInsert;
type Product = typeof products.$inferInsert & {
  id: string;
  sizes: Omit<typeof variants.$inferInsert, "productId">[];
};

const img = (name: string, alt: string) => ({ src: `/images/${name}.webp`, alt });
const ingredients = (value: string) => ({ label: "Ingredients", value });
const jarNote =
  "Keep the lid on and the jar at room temperature, out of direct sun. Honey doesn't need the fridge. If it sets, stand the jar in warm water, no hotter than you can hold your hand in, until it loosens.";

export const seedCategories: (Category & { id: string })[] = [
  {
    id: "cat-raw-honey",
    slug: "raw-honey",
    name: "Raw honey",
    description: "Mixed-forage honeys, strained but not heated past hive warmth.",
    position: 1,
  },
  {
    id: "cat-floral-honey",
    slug: "floral-honey",
    name: "Floral honey",
    description: "Honeys taken while one plant was doing most of the flowering.",
    position: 2,
  },
  {
    id: "cat-honeycomb",
    slug: "honeycomb",
    name: "Honeycomb",
    description: "Honey still sealed in the wax it was stored in.",
    position: 3,
  },
  {
    id: "cat-bee-products",
    slug: "bee-products",
    name: "Bee products",
    description: "Pollen and propolis, the other things a hive makes and gathers.",
    position: 4,
  },
  {
    id: "cat-gift-sets",
    slug: "gift-sets",
    name: "Gift sets",
    description: "Boxes and collections, packed and ready to hand over.",
    position: 5,
  },
];

export const seedProducts: Product[] = [
  {
    id: "prod-wildflower",
    slug: "wildflower-raw-honey",
    name: "Wildflower raw honey",
    categoryId: "cat-raw-honey",
    pfund: 62,
    rank: 1,
    summary: "The everyday jar: meadow flowers, light amber, a little citrus at the end.",
    description:
      "Wildflower honey is whatever was open that summer. Clover and bramble do most of the work in this one, with thistle and knapweed behind them, so it lands in the middle of the colour line: rounder than acacia, brighter than chestnut.\n\nIt's the jar to reach for when a recipe just says honey. It dissolves easily, holds its flavour in a dressing and doesn't bully a bowl of yogurt.",
    tasting: "Clover, warm hay, a squeeze of orange",
    origin:
      "Taken in late July from hives set along field margins and hay meadows. The bees choose the mix, so the colour and taste shift a little each year. The frames are cut, spun and passed through a coarse strainer that catches wax and leaves the pollen in.",
    storage: jarNote,
    specs: [
      ingredients("Raw honey"),
      { label: "Texture", value: "Runny, sets softly in 3 to 6 months" },
      { label: "Good with", value: "Yogurt, dressings, roast vegetables" },
    ],
    images: [
      img("dastranj/jar-wildflower", "Jar of Dastranj wildflower honey, clear light amber, with a wooden lid"),
      img("meadow", "Poppies standing above a pale summer meadow"),
      img("dipper", "A hand lifting a wooden dipper out of an open jar of honey"),
    ],
    sizes: [
      { id: "var-wildflower-250", label: "250 g", sku: "HV-WLD-250", priceCents: 1200, stock: 64, position: 1 },
      { id: "var-wildflower-500", label: "500 g", sku: "HV-WLD-500", priceCents: 2100, stock: 38, position: 2 },
      { id: "var-wildflower-1000", label: "1 kg", sku: "HV-WLD-1000", priceCents: 3800, stock: 12, position: 3 },
    ],
  },
  {
    id: "prod-acacia",
    slug: "acacia-honey",
    name: "Acacia honey",
    categoryId: "cat-floral-honey",
    pfund: 10,
    rank: 2,
    summary: "Nearly clear, very mild, and slow to set. Sweetness without much argument.",
    description:
      "Acacia honey comes from the white blossom of the black locust tree, which flowers for about ten days in May. Miss them and there isn't any until next year.\n\nIt's the palest honey we carry and the quietest. High in fructose, it can stay liquid for a year or more, which makes it the easy choice for cold drinks, delicate cheese and anyone who finds most honey too strong.",
    tasting: "Vanilla, white flowers, a clean finish",
    origin:
      "Taken in the last week of May, as soon as the blossom drops, so that nothing darker gets into the frames. It's strained once and jarred within a few weeks.",
    storage: jarNote,
    specs: [
      ingredients("Raw honey"),
      { label: "Texture", value: "Runny, stays liquid for a year or more" },
      { label: "Good with", value: "Fresh cheese, green tea, fruit" },
    ],
    images: [
      img("dastranj/jar-acacia", "Jar of Dastranj acacia honey, pale straw gold, with a wooden lid"),
      img("acacia-blossom", "White black locust blossom hanging among new leaves"),
    ],
    sizes: [
      { id: "var-acacia-250", label: "250 g", sku: "HV-ACA-250", priceCents: 1400, stock: 41, position: 1 },
      { id: "var-acacia-500", label: "500 g", sku: "HV-ACA-500", priceCents: 2500, stock: 22, position: 2 },
    ],
  },
  {
    id: "prod-lavender",
    slug: "lavender-honey",
    name: "Lavender honey",
    categoryId: "cat-floral-honey",
    pfund: 32,
    rank: 4,
    summary: "Gold and floral with a herbal edge. It sets fine and creamy by winter.",
    description:
      "Bees work lavender from the first purple to the last. The honey keeps some of the plant's herbal side, but it tastes of the flower far more than of soap or sachets.\n\nThere's nothing added: no oil, no infusion. It sets into very fine crystals, so by winter you can spread it like butter.",
    tasting: "Dried herbs, almond, a soft floral lift",
    origin:
      "Taken in early August from hives stood at the edge of lavender rows. We ask for the frames before the stubble is cut, because the bees move on to other flowers within days.",
    storage: jarNote,
    specs: [
      ingredients("Raw honey"),
      { label: "Texture", value: "Sets smooth and spreadable" },
      { label: "Good with", value: "Toast, goat's cheese, shortbread" },
    ],
    images: [
      img("dastranj/jar-lavender", "Jar of Dastranj lavender honey, clear gold, with a wooden lid"),
      img("lavender", "Lavender stems in soft evening light"),
    ],
    sizes: [
      { id: "var-lavender-250", label: "250 g", sku: "HV-LAV-250", priceCents: 1600, stock: 27, position: 1 },
      { id: "var-lavender-500", label: "500 g", sku: "HV-LAV-500", priceCents: 2900, stock: 0, position: 2 },
    ],
  },
  {
    id: "prod-chestnut",
    slug: "chestnut-honey",
    name: "Chestnut honey",
    categoryId: "cat-raw-honey",
    pfund: 96,
    rank: 5,
    summary: "Deep amber and properly bitter at the edges. For people who like dark chocolate.",
    description:
      "Sweet chestnut trees flower in June and give a honey that tastes nothing like the nut. It's woody, tannic and a little bitter, closer to strong tea or burnt sugar.\n\nPeople either finish the jar in a week or give it away. Try it on something fatty and salty first: aged cheese, grilled lamb, a slab of buttered rye.",
    tasting: "Burnt sugar, walnut skin, strong black tea",
    origin:
      "Taken in early July from hives placed inside chestnut woodland. Bees gather both nectar and sap there, and the honey is high in pollen, which is where the bitterness comes from.",
    storage: jarNote,
    specs: [
      ingredients("Raw honey"),
      { label: "Texture", value: "Runny, slow to set" },
      { label: "Good with", value: "Aged cheese, lamb, rye bread" },
    ],
    images: [
      img("dastranj/jar-chestnut", "Jar of Dastranj chestnut honey, deep reddish amber, with a wooden lid"),
      img("chestnuts", "Sweet chestnuts in a lined basket beside their burrs and leaves"),
    ],
    sizes: [
      { id: "var-chestnut-250", label: "250 g", sku: "HV-CHE-250", priceCents: 1500, stock: 33, position: 1 },
      { id: "var-chestnut-500", label: "500 g", sku: "HV-CHE-500", priceCents: 2700, stock: 16, position: 2 },
    ],
  },
  {
    id: "prod-forest",
    slug: "forest-honey",
    name: "Forest honey",
    categoryId: "cat-raw-honey",
    pfund: 118,
    rank: 6,
    summary: "The darkest jar. Made from honeydew rather than nectar: malty, resinous, less sweet.",
    description:
      "Forest honey doesn't start in a flower. Small insects feed on fir and spruce sap and leave drops of sweet honeydew on the needles, and the bees collect that instead of nectar.\n\nThe result is almost black in the jar and tastes of malt, resin and dried fruit. It's noticeably less sweet than the others, which makes it good in savoury cooking and in porridge on a cold morning.",
    tasting: "Malt, pine resin, prune",
    origin:
      "Taken in late August from hives at the edge of conifer forest, and only in years when there's enough honeydew. Some years there is none.",
    storage: jarNote,
    specs: [
      ingredients("Raw honeydew honey"),
      { label: "Texture", value: "Thick, very slow to set" },
      { label: "Good with", value: "Porridge, marinades, blue cheese" },
    ],
    images: [
      img("dastranj/jar-forest", "Jar of Dastranj forest honey, almost black with a red glow, with a wooden lid"),
      img("fir-forest", "Mist lifting off a dark conifer forest"),
    ],
    sizes: [
      { id: "var-forest-250", label: "250 g", sku: "HV-FOR-250", priceCents: 1500, stock: 29, position: 1 },
      { id: "var-forest-500", label: "500 g", sku: "HV-FOR-500", priceCents: 2700, stock: 9, position: 2 },
    ],
  },
  {
    id: "prod-ginger",
    slug: "honey-ginger-blend",
    name: "Honey and ginger blend",
    categoryId: "cat-raw-honey",
    pfund: 54,
    rank: 7,
    summary: "Wildflower honey stirred with fresh ginger root. Made for hot water and lemon.",
    description:
      "Two ingredients. We grate fresh ginger, press it, and stir the juice and a little of the pulp into wildflower honey until it carries real heat.\n\nA spoonful in hot water with lemon is the obvious use. It's also the quickest glaze we know: brush it on carrots, salmon or chicken for the last ten minutes.",
    tasting: "Fresh ginger heat, lemon peel, meadow honey",
    origin:
      "Our wildflower honey, blended in small batches through the winter. Because of the fresh ginger it keeps for less time than plain honey.",
    storage:
      "Keep it in the fridge once opened and use it within 8 weeks. A little separation is normal, so stir before using.",
    specs: [
      ingredients("Raw honey (92%), fresh ginger (8%)"),
      { label: "Texture", value: "Runny, with fine ginger pulp" },
      { label: "Good with", value: "Hot water and lemon, glazes, stir-fries" },
    ],
    images: [
      img("dastranj/jar-ginger", "Jar of Dastranj honey and ginger blend, warm gold, with a wooden lid"),
      img("ginger-lemon", "A bowl of honey with ginger root and sliced lemon on pale wood"),
    ],
    sizes: [{ id: "var-ginger-250", label: "250 g", sku: "HV-GIN-250", priceCents: 1300, stock: 45, position: 1 }],
  },
  {
    id: "prod-honeycomb",
    slug: "raw-honeycomb",
    name: "Raw honeycomb",
    categoryId: "cat-honeycomb",
    pfund: null,
    rank: 3,
    summary: "A cut of comb, capped by the bees and untouched since. Wax and all.",
    description:
      "This is honey before anyone does anything to it: a slab cut straight from the frame, drained and boxed. Each cell is still sealed with the wax lid the bees gave it.\n\nYou can eat the wax. Chew it like gum and leave it on the side of the plate, or let it melt a little on hot toast. Put a whole piece on a cheese board and the board is done.",
    tasting: "Clean beeswax, light meadow honey",
    origin:
      "Cut in July from new frames the bees drew themselves, without a wired foundation sheet, so there's nothing in the box but wax and honey.",
    storage:
      "Keep it flat, covered and at room temperature. It will drip, so store it on a plate. Best within 6 months, while the honey is still liquid.",
    specs: [
      ingredients("Raw honeycomb (honey and beeswax)"),
      { label: "Texture", value: "Soft wax cells, liquid honey" },
      { label: "Good with", value: "Cheese boards, hot toast, ice cream" },
    ],
    images: [
      img("honeycomb", "A golden slab of cut honeycomb on a white plate"),
      img("comb-macro", "Light coming through rows of filled honeycomb cells"),
    ],
    sizes: [
      { id: "var-honeycomb-200", label: "200 g", sku: "HV-CMB-200", priceCents: 1800, stock: 14, position: 1 },
      { id: "var-honeycomb-400", label: "400 g", sku: "HV-CMB-400", priceCents: 3200, stock: 4, position: 2 },
    ],
  },
  {
    id: "prod-pollen",
    slug: "bee-pollen",
    name: "Bee pollen",
    categoryId: "cat-bee-products",
    pfund: null,
    rank: 8,
    summary: "Soft granules in yellow, orange and brown. Floral, slightly bitter, good on breakfast.",
    description:
      "Bees pack pollen into small pellets and carry it home on their back legs. Every colour in the jar is a different plant, so no two spoonfuls match.\n\nThe taste is floral and a little bitter with a soft, chalky bite. Scatter it over yogurt or fruit rather than cooking it, because heat flattens the flavour.",
    tasting: "Dried flowers, hay, a light bitterness",
    origin:
      "Collected in spring from traps that take a share of what comes through the hive door and leave the rest. It's dried gently at low temperature, then sorted by hand.",
    storage: "Keep it sealed, dry and out of the light. It holds its colour and flavour longest in the fridge.",
    specs: [
      ingredients("Bee pollen"),
      { label: "Texture", value: "Soft, crumbly granules" },
      { label: "Allergy advice", value: "Not for anyone allergic to pollen or bee products" },
    ],
    images: [
      img("pollen-bowl", "A white bowl of bee pollen beside a small glass of honey"),
      img("pollen-pile", "A heap of bee pollen granules in yellow, orange and brown"),
    ],
    sizes: [
      { id: "var-pollen-120", label: "120 g", sku: "HV-POL-120", priceCents: 1400, stock: 31, position: 1 },
      { id: "var-pollen-250", label: "250 g", sku: "HV-POL-250", priceCents: 2500, stock: 18, position: 2 },
    ],
  },
  {
    id: "prod-propolis",
    slug: "propolis-extract",
    name: "Propolis extract",
    categoryId: "cat-bee-products",
    pfund: null,
    rank: 11,
    summary: "The resin bees use to seal the hive, steeped in food-grade alcohol. A few drops go a long way.",
    description:
      "Propolis is tree resin that bees gather from buds and bark, mix with wax and use as glue. They fill gaps with it and varnish the inside of the hive.\n\nWe steep it in food-grade alcohol, then filter it. It's dark, aromatic and strong, with a taste somewhere between pine, clove and old wood. Add a few drops to tea or a spoon of honey. We sell it as a food, and make no health claims for it.",
    tasting: "Pine resin, clove, warm wood",
    origin:
      "Scraped from hive frames during spring cleaning, sorted by hand, and steeped for four weeks before filtering.",
    storage: "Keep the bottle upright and out of the light. It stains, so mind the worktop.",
    specs: [
      ingredients("Food-grade alcohol, propolis (20%)"),
      { label: "Contains", value: "Alcohol" },
      { label: "Allergy advice", value: "Not for anyone allergic to bee products" },
    ],
    images: [
      img("dastranj/propolis", "Amber dropper bottle labelled Dastranj propolis extract on pale stone"),
      img("propolis-raw", "Rough pieces of raw propolis resin"),
    ],
    sizes: [{ id: "var-propolis-30", label: "30 ml", sku: "HV-PRO-30", priceCents: 1900, stock: 0, position: 1 }],
  },
  {
    id: "prod-gift-box",
    slug: "honey-gift-box",
    name: "Honey gift box",
    categoryId: "cat-gift-sets",
    pfund: null,
    rank: 9,
    summary: "Three jars from pale to dark in a forest green box. The one to send when you're unsure.",
    description:
      "One pale honey, one amber, one dark, so there's something in the box for everybody. The lid lifts, the jars sit in shredded paper, and there's nothing for you to wrap.\n\nAdd a note at checkout and we'll write it on a plain card. We leave the prices out of the parcel.",
    tasting: null,
    origin: "Packed by hand to order from the same jars we sell one by one.",
    storage: jarNote,
    specs: [
      { label: "Box", value: "Rigid card, forest green, 24 × 18 × 10 cm" },
      { label: "Good for", value: "Thank yous, hosts, new neighbours" },
    ],
    contents: ["Acacia honey, 250 g", "Wildflower raw honey, 250 g", "Forest honey, 250 g", "A plain card with your note"],
    images: [
      img("dastranj/gift-box", "Open forest green gift box holding three jars of Dastranj honey in cream paper"),
      img("honey-ribbon", "Honey folding into itself as it pours"),
    ],
    sizes: [{ id: "var-gift-box", label: "3 × 250 g", sku: "HV-GFT-BOX", priceCents: 4900, stock: 24, position: 1 }],
  },
  {
    id: "prod-winter",
    slug: "winter-honey-collection",
    name: "Winter honey collection",
    categoryId: "cat-gift-sets",
    pfund: null,
    rank: 10,
    isSeasonal: true,
    summary: "Chestnut, forest and ginger: the three we use most between November and March.",
    description:
      "Every season we put three jars together that suit the weather. Winter's are the dark ones: chestnut for the cheese board, forest for porridge, and honey and ginger for the evenings when somebody has a cold.\n\nIt costs less than the three jars bought separately, and it's gone when the season is.",
    tasting: null,
    origin: "Chestnut from July, forest from August, and ginger honey blended through the winter.",
    storage:
      "Keep the chestnut and forest jars at room temperature. The honey and ginger goes in the fridge once opened and is best within 8 weeks.",
    specs: [
      { label: "Available", value: "November to March" },
      { label: "Good for", value: "Cold mornings, long dinners" },
    ],
    contents: ["Chestnut honey, 250 g", "Forest honey, 250 g", "Honey and ginger blend, 250 g"],
    images: [
      img("dastranj/set-winter", "Three Dastranj jars together: chestnut, forest, and honey and ginger"),
      img("winter-table", "A jar of honey with mandarin segments and pale flowers on a dark table"),
    ],
    sizes: [{ id: "var-winter", label: "3 × 250 g", sku: "HV-SET-WIN", priceCents: 3900, stock: 19, position: 1 }],
  },
  {
    id: "prod-tasting",
    slug: "light-to-dark-tasting-set",
    name: "Light to dark tasting set",
    categoryId: "cat-gift-sets",
    pfund: null,
    rank: 12,
    summary: "Five small jars in colour order, acacia to forest, with a card to taste along with.",
    description:
      "The fastest way to find out which honey you like. Line up the five jars, start at the pale end, and work towards the dark. Most people are surprised by where they stop.\n\nThe card explains the colour scale and gives you somewhere to write down what you taste.",
    tasting: null,
    origin: "Filled from the same batches as our full-size jars.",
    storage: jarNote,
    specs: [
      { label: "Jars", value: "Five, 60 g each" },
      { label: "Good for", value: "Curious cooks, two to six people at a table" },
    ],
    contents: [
      "Acacia honey, 60 g",
      "Lavender honey, 60 g",
      "Wildflower raw honey, 60 g",
      "Chestnut honey, 60 g",
      "Forest honey, 60 g",
      "Tasting card",
    ],
    images: [
      img("dastranj/set-tasting", "Five Dastranj jars in a line running from pale acacia to dark forest honey"),
      img("dastranj/lineup", "Five Dastranj jars side by side, ordered from light to dark"),
    ],
    sizes: [{ id: "var-tasting", label: "5 × 60 g", sku: "HV-SET-TAS", priceCents: 3400, stock: 26, position: 1 }],
  },
];
