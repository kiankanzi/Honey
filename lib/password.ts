import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const N = 32768;
const options = { N, r: 8, p: 1, maxmem: 128 * N * 8 * 2 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 64, options, (err, key) => (err ? reject(err) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

/** Pass null for an unknown account: the same work is done, so timing gives nothing away. */
export async function verifyPassword(password: string, stored: string | null) {
  const [, salt, key] = stored?.split("$") ?? [];
  const actual = await derive(password, salt ? Buffer.from(salt, "base64") : randomBytes(16));
  if (!key) return false;
  const expected = Buffer.from(key, "base64");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
