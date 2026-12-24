import "server-only";
import { revalidateTag, updateTag } from "next/cache";
import { after } from "next/server";

/** Longer than any page here takes to render, including on a cold start with a hosted database. */
const RENDERS_FINISH_MS = 3000;

/**
 * Refreshes every cached page that shows this data. Call it after saving, from a server action.
 *
 * Once isn't enough. Next.js dates a cached page by when it finished rendering, so a page that read
 * the old data just before the save and finished just after it counts as up to date, and would keep
 * the old price or stock for up to an hour. The second refresh, once those renders are done,
 * replaces it.
 */
export function changed(tag: "catalog" | "articles" | "recipes" | "settings") {
  updateTag(tag);
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, RENDERS_FINISH_MS));
    revalidateTag(tag, { expire: 0 });
  });
}
