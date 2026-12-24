import { eq } from "drizzle-orm";
import { db, media } from "@/lib/db";

/** Serves images uploaded in the admin. An upload never changes, so it can be cached for good. */
export async function GET(_: Request, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  const [file] = await db().select().from(media).where(eq(media.id, id));
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(file.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
