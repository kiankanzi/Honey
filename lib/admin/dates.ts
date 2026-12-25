import { digits, latinDigits, type Lang } from "@/lib/i18n";

const jalali = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
const DAY = 86_400_000;

function toJalali(d: Date) {
  const part = Object.fromEntries(jalali.formatToParts(d).map((p) => [p.type, parseInt(p.value)]));
  return [part.year, part.month, part.day] as const;
}

/** Guesses from the length of the months, then looks a few days around the guess. Null if there's no such day. */
function fromJalali(y: number, m: number, d: number) {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const guess = Date.UTC(y + 621, 2, 21, 9) + ((m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d - 1) * DAY;
  for (let off = -2; off <= 2; off++) {
    const date = new Date(guess + off * DAY);
    if (toJalali(date).join() === [y, m, d].join()) return date;
  }
  return null;
}

/** How a day is written in its field: ۱۴۰۵/۰۹/۱۷ in Persian, 2026-12-08 for the browser's own date field. */
export function dayField(lang: Lang, date: Date) {
  if (lang === "en") return date.toISOString().slice(0, 10);
  const [y, m, d] = toJalali(date);
  return digits("fa", `${y}/${String(m).padStart(2, "0")}/${String(d).padStart(2, "0")}`);
}

/** Reads either of the two. A year before 1700 is a Persian one. */
export function readDay(text: string) {
  const m = /^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/.exec(latinDigits(text.trim()));
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number);
  if (y < 1700) return fromJalali(y, mo, d);
  const date = new Date(Date.UTC(y, mo - 1, d, 9));
  return date.getUTCMonth() === mo - 1 && date.getUTCDate() === d ? date : null;
}
