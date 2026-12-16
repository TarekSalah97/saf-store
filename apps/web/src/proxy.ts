import { NextResponse, type NextRequest } from "next/server";
import { DRAFT_PATHS, POLICIES_CONFIRMED } from "@/lib/site";

/** Personal or transactional pages: never in search results. */
const PRIVATE = ["/cart", "/checkout", "/order-confirmed"];

/**
 * Keeps search engines away from the hidden shop preview before launch, and from draft policies.
 * Reads STORE_OPEN at request time, like isStoreOpen().
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hidden =
    (process.env.STORE_OPEN !== "true" && pathname !== "/") ||
    PRIVATE.includes(pathname) ||
    (!POLICIES_CONFIRMED && DRAFT_PATHS.includes(pathname));
  const response = NextResponse.next();
  if (hidden) response.headers.set("X-Robots-Tag", "noindex");
  return response;
}

export const config = {
  // Pages only: skip assets and files with an extension (images, sitemap.xml, robots.txt…)
  matcher: ["/((?!_next/|.*\\.).*)"],
};
