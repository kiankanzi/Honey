import { sql } from "drizzle-orm";
import {
  blob,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export type ImageRef = { src: string; alt: string };
export type Spec = { label: string; value: string };
export type IngredientGroup = { title: string; items: string[] };
/** `region` is a province in Iran and a state in the United States, where the first orders went. */
export type Address = {
  line1: string;
  line2?: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
};

/**
 * The Persian text of a row. Persian is the shop's first language and the other text columns hold
 * English. Whichever one is empty is shown in the other language, see lib/data/pick.ts.
 */
export type CategoryFa = { name: string; description: string };
export type ProductFa = {
  name: string;
  summary: string;
  description: string;
  tasting: string;
  origin: string;
  storage: string;
  specs: Spec[];
  contents: string[];
  /** Descriptions of the pictures, in the same order as `images`. */
  alts: string[];
};
export type ArticleFa = { title: string; excerpt: string; body: string; alt: string };
export type RecipeFa = {
  title: string;
  excerpt: string;
  serves: string;
  ingredients: IngredientGroup[];
  steps: string[];
  note: string;
  alt: string;
};

const id = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());
const createdAt = () =>
  integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`);

/* ---------- people ---------- */

export const users = sqliteTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["customer", "admin"] }).notNull().default("customer"),
  address: text("address", { mode: "json" }).$type<Address>(),
  createdAt: createdAt(),
});

export const sessions = sqliteTable(
  "sessions",
  {
    /** SHA-256 of the cookie value. The value itself is never stored. */
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user").on(t.userId)],
);

export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: integer("reset_at", { mode: "timestamp" }).notNull(),
});

/* ---------- catalogue ---------- */

export const categories = sqliteTable("categories", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  position: integer("position").notNull().default(0),
  fa: text("fa", { mode: "json" }).$type<CategoryFa>(),
});

export const products = sqliteTable(
  "products",
  {
    id: id(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    summary: text("summary").notNull(),
    description: text("description").notNull(),
    categoryId: text("category_id").notNull(),
    /** Honey colour on the Pfund scale, in millimetres. Empty for anything that isn't honey. */
    pfund: integer("pfund"),
    tasting: text("tasting"),
    origin: text("origin").notNull().default(""),
    storage: text("storage").notNull().default(""),
    specs: text("specs", { mode: "json" }).$type<Spec[]>().notNull().default([]),
    contents: text("contents", { mode: "json" }).$type<string[]>().notNull().default([]),
    images: text("images", { mode: "json" }).$type<ImageRef[]>().notNull().default([]),
    fa: text("fa", { mode: "json" }).$type<ProductFa>(),
    status: text("status", { enum: ["active", "draft"] }).notNull().default("active"),
    /** Shop-set order for "popularity" until there are enough sales to rank by. */
    rank: integer("rank").notNull().default(100),
    isSeasonal: integer("is_seasonal", { mode: "boolean" }).notNull().default(false),
    isSample: integer("is_sample", { mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [index("products_category").on(t.categoryId)],
);

export const variants = sqliteTable(
  "variants",
  {
    id: id(),
    productId: text("product_id").notNull(),
    label: text("label").notNull(),
    sku: text("sku").notNull().unique(),
    /** The dollar price from before the shop sold in toman. Kept for older copies of the site. */
    priceCents: integer("price_cents").notNull(),
    /** A size without a price in toman isn't sold. */
    priceToman: integer("price_toman"),
    /** Only for sizes that aren't a weight or a volume. "250 g" is translated on its own. */
    labelFa: text("label_fa"),
    stock: integer("stock").notNull().default(0),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("variants_product").on(t.productId)],
);

export const reviews = sqliteTable(
  "reviews",
  {
    id: id(),
    productId: text("product_id").notNull(),
    userId: text("user_id").notNull(),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    body: text("body").notNull(),
    status: text("status", { enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("reviews_one_each").on(t.productId, t.userId)],
);

export const wishlist = sqliteTable(
  "wishlist",
  {
    userId: text("user_id").notNull(),
    productId: text("product_id").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.productId] })],
);

/* ---------- orders ---------- */

export const orderStatuses = [
  "awaiting_payment",
  "paid",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const orders = sqliteTable(
  "orders",
  {
    id: id(),
    number: text("number").notNull().unique(),
    /** Unguessable key for the confirmation page of a guest order. */
    token: text("token").notNull().unique(),
    userId: text("user_id"),
    email: text("email").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    address: text("address", { mode: "json" }).$type<Address>().notNull(),
    note: text("note"),
    shippingMethod: text("shipping_method").notNull(),
    /** USD orders hold cents. IRT orders hold whole toman, in the same columns. */
    currency: text("currency", { enum: ["USD", "IRT"] }).notNull().default("USD"),
    subtotal: integer("subtotal_cents").notNull(),
    shipping: integer("shipping_cents").notNull(),
    total: integer("total_cents").notNull(),
    status: text("status", { enum: orderStatuses }).notNull().default("awaiting_payment"),
    createdAt: createdAt(),
  },
  (t) => [index("orders_user").on(t.userId)],
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: id(),
    orderId: text("order_id").notNull(),
    productId: text("product_id").notNull(),
    variantId: text("variant_id").notNull(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    label: text("label").notNull(),
    image: text("image").notNull().default(""),
    /** In the currency of the order. */
    price: integer("price_cents").notNull(),
    qty: integer("qty").notNull(),
  },
  (t) => [index("order_items_order").on(t.orderId)],
);

/* ---------- editorial ---------- */

export const articles = sqliteTable("articles", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: text("category").notNull(),
  /** Markdown subset, see components/store/prose.tsx */
  body: text("body").notNull(),
  cover: text("cover", { mode: "json" }).$type<ImageRef>().notNull(),
  fa: text("fa", { mode: "json" }).$type<ArticleFa>(),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  status: text("status", { enum: ["published", "draft"] }).notNull().default("published"),
  isSample: integer("is_sample", { mode: "boolean" }).notNull().default(false),
  publishedAt: integer("published_at", { mode: "timestamp" }).notNull(),
  createdAt: createdAt(),
});

export const recipes = sqliteTable("recipes", {
  id: id(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  category: text("category").notNull(),
  difficulty: text("difficulty", { enum: ["Easy", "Medium", "Involved"] }).notNull(),
  prepMinutes: integer("prep_minutes").notNull(),
  cookMinutes: integer("cook_minutes").notNull().default(0),
  serves: text("serves").notNull(),
  ingredients: text("ingredients", { mode: "json" }).$type<IngredientGroup[]>().notNull(),
  steps: text("steps", { mode: "json" }).$type<string[]>().notNull(),
  note: text("note"),
  cover: text("cover", { mode: "json" }).$type<ImageRef>().notNull(),
  productSlug: text("product_slug"),
  fa: text("fa", { mode: "json" }).$type<RecipeFa>(),
  featured: integer("featured", { mode: "boolean" }).notNull().default(false),
  status: text("status", { enum: ["published", "draft"] }).notNull().default("published"),
  isSample: integer("is_sample", { mode: "boolean" }).notNull().default(false),
  createdAt: createdAt(),
});

/* ---------- inbox, media, settings ---------- */

export const messages = sqliteTable("messages", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic").notNull(),
  body: text("body").notNull(),
  status: text("status", { enum: ["new", "done"] }).notNull().default("new"),
  createdAt: createdAt(),
});

export const subscribers = sqliteTable("subscribers", {
  id: id(),
  email: text("email").notNull().unique(),
  createdAt: createdAt(),
});

export const media = sqliteTable("media", {
  id: id(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  size: integer("size").notNull(),
  data: blob("data", { mode: "buffer" }).notNull(),
  createdAt: createdAt(),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});
