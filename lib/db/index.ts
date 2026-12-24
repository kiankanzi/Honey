import "server-only";
import { dbMode, openClient, openDb, type Db } from "./connect";

const holder = globalThis as unknown as { __hivenDb?: Db };

/** Opened on first use so importing a page never touches the database. */
export function db(): Db {
  return (holder.__hivenDb ??= openDb(openClient()));
}

export const isReadOnly = () => dbMode() === "sample";
export const READ_ONLY_MESSAGE =
  "This copy of the shop is a preview without a database, so nothing can be saved here yet.";

export * from "./schema";
