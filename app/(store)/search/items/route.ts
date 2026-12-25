import { getSearchItems } from "@/lib/data/search";

/** What the search box in the header looks through. Fetched the first time it opens. */
export async function GET() {
  return Response.json(await getSearchItems());
}
