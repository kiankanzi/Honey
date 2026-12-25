import { getSearchItems } from "@/lib/data/search";

/** What the search box in the header looks through. Fetched the first time it opens. */
export async function GET(_: Request, { params }: RouteContext<"/[lang]/search/items">) {
  const { lang } = await params;
  return Response.json(await getSearchItems(lang === "en" ? "en" : "fa"));
}
