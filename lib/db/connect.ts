import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

/**
 * remote  a hosted libSQL/Turso database
 * local   a SQLite file next to the app
 * sample  a serverless host with no database: the seeded catalogue, read-only
 */
export type DbMode = "remote" | "local" | "sample";

export function dbMode(): DbMode {
  if (process.env.TURSO_DATABASE_URL) return "remote";
  if (process.env.VERCEL) return "sample";
  return "local";
}

export const localFile = () =>
  process.env.HIVEN_DB_FILE || path.join(process.cwd(), "data", "hiven.db");
export const sampleFile = () => path.join(process.cwd(), "data", "sample.db");

function runtimeUrl() {
  switch (dbMode()) {
    case "remote":
      return process.env.TURSO_DATABASE_URL!;
    case "local":
      return `file:${localFile()}`;
    case "sample": {
      // The deployed bundle is read-only, and SQLite wants to write beside its file.
      // Named after its age, so a copy left by an earlier version isn't picked up again.
      const copy = path.join(os.tmpdir(), `hiven-sample-${Math.round(fs.statSync(sampleFile()).mtimeMs)}.db`);
      if (!fs.existsSync(copy)) {
        fs.copyFileSync(sampleFile(), `${copy}.${process.pid}`);
        fs.renameSync(`${copy}.${process.pid}`, copy);
      }
      return `file:${copy}`;
    }
  }
}

export function openClient(url = runtimeUrl()): Client {
  return createClient({
    url,
    authToken: dbMode() === "remote" ? process.env.TURSO_AUTH_TOKEN : undefined,
  });
}

export const openDb = (client: Client) => drizzle(client, { schema });
export type Db = ReturnType<typeof openDb>;
