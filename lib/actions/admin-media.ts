"use server";

import { currentUser, requireAdmin } from "@/lib/auth";
import { db, isReadOnly, media, READ_ONLY_MESSAGE } from "@/lib/db";
import { formLang } from "@/lib/validation";

const MAX = 4 * 1024 * 1024;

/** Decides by the first bytes of the file. The name and the type the browser sent can't be trusted. */
function sniff(b: Buffer) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}

/** `error` is a key from lib/messages.ts. */
export async function uploadImage(data: FormData): Promise<{ src: string } | { error: string }> {
  if (!(await currentUser())) return { error: "expired" };
  await requireAdmin(formLang(data));
  if (isReadOnly()) return { error: READ_ONLY_MESSAGE };
  const file = data.get("file");
  if (!(file instanceof File) || !file.size) return { error: "admin.upload.need" };
  if (file.size > MAX) return { error: "admin.upload.big|4" };
  const bytes = Buffer.from(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type) return { error: "admin.upload.type" };
  const [row] = await db()
    .insert(media)
    .values({ name: file.name.slice(0, 200), type, size: bytes.length, data: bytes })
    .returning({ id: media.id });
  return { src: `/media/${row.id}` };
}
