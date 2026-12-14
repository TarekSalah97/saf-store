import "server-only";
import { connection } from "next/server";

/**
 * Launch switch. Until STORE_OPEN=true (deploy/.env), the home page stays the
 * coming-soon + waitlist page and the shop pages are only a hidden preview
 * (reachable by URL, not linked, not indexed).
 *
 * Read at request time, so flipping it needs only `docker compose up -d web`, no rebuild.
 */
export async function isStoreOpen() {
  await connection();
  return process.env.STORE_OPEN === "true";
}
