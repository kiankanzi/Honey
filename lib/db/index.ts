import "server-only";
import { dbMode, openClient, openDb, type Db } from "./connect";

const holder = globalThis as unknown as { __hivenDb?: Db };

/** Opened on first use so importing a page never touches the database. */
export function db(): Db {
  return (holder.__hivenDb ??= openDb(openClient()));
}

export const isReadOnly = () => dbMode() === "sample";
/** A key from lib/messages.ts. */
export const READ_ONLY_MESSAGE = "readonly";

export * from "./schema";
