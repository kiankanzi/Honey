/**
 * Creates or updates the database: migrations, then sample content if the shop is empty,
 * then the first administrator if ADMIN_EMAIL and ADMIN_PASSWORD are set.
 * Safe to run as often as you like. Runs before every build.
 */
import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { dbMode, localFile, openClient, openDb, sampleFile } from "../lib/db/connect";
import { products, sessions, users } from "../lib/db/schema";
import { fillPersian, renameSamples, seed } from "../lib/db/seed";
import { hashPassword } from "../lib/password";

async function main() {
  const mode = dbMode();
  let url: string | undefined;
  if (mode !== "remote") {
    const file = mode === "sample" ? sampleFile() : localFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    url = `file:${file}`;
  }

  const client = openClient(url);
  const db = openDb(client);
  if (mode === "local") await client.execute("PRAGMA journal_mode = WAL");
  await migrate(db, { migrationsFolder: "./drizzle" });

  const [existing] = await db.select({ id: products.id }).from(products).limit(1);
  if (!existing) {
    await seed(db);
    console.log("Added the sample catalogue, recipes and journal.");
  }
  await fillPersian(db);
  await renameSamples(db);

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (mode !== "sample" && email && password) {
    if (password.length < 12) throw new Error("ADMIN_PASSWORD needs at least 12 characters.");
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) {
      await db.insert(users).values({
        email,
        name: "Shop owner",
        role: "admin",
        passwordHash: await hashPassword(password),
      });
      console.log("Created the administrator account.");
    } else if (user.role !== "admin") {
      // Addresses aren't verified at sign-up, so whoever registered this one may not own it.
      // Taking it over means a new password and no surviving sessions.
      await db
        .update(users)
        .set({ role: "admin", passwordHash: await hashPassword(password) })
        .where(eq(users.id, user.id));
      await db.delete(sessions).where(eq(sessions.userId, user.id));
      console.log("Took over the existing account as administrator, with the password you set.");
    }
  }

  client.close();
  console.log(`Database ready (${mode}).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
