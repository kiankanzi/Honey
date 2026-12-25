const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** $21 for whole dollars, $21.50 otherwise. */
export const money = (cents: number) =>
  cents % 100 === 0 ? whole.format(cents / 100) : usd.format(cents / 100);
/** Always two decimals, for columns that add up. */
export const moneyExact = (cents: number) => usd.format(cents / 100);

const day = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const short = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
export const longDate = (d: Date | number) => day.format(d);
export const shortDate = (d: Date | number) => short.format(d);

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function minutes(total: number) {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export const readingMinutes = (text: string) =>
  Math.max(1, Math.round(text.trim().split(/\s+/).length / 220));

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const orderStatusLabel: Record<string, string> = {
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  packed: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/** The weight a size label describes: "500 g", "1 kg", "3 × 250 g". Null for anything else. */
export function gramsIn(label: string) {
  const m = /^(?:(\d+)\s*×\s*)?(\d+(?:\.\d+)?)\s*(kg|g)$/i.exec(label.trim());
  return m ? Number(m[1] ?? 1) * Number(m[2]) * (m[3].toLowerCase() === "kg" ? 1000 : 1) : null;
}

/** "$4.80 per 100 g", so sizes can be compared. */
export function perHundred(cents: number, label: string) {
  const grams = gramsIn(label);
  return grams ? `${moneyExact((cents / grams) * 100)} per 100 g` : null;
}
