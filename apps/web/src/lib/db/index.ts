import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type DB = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as { db?: DB };

/** Returns a database client, or null when DATABASE_URL isn't configured. */
export function getDb(): DB | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!globalForDb.db) {
    const client = postgres(url, { prepare: false, max: 5 });
    globalForDb.db = drizzle(client, { schema });
  }
  return globalForDb.db;
}
