import "server-only";

/**
 * Minimal client for the Medusa store API (server-side only).
 *
 * In production the storefront talks to the backend container directly
 * (MEDUSA_BACKEND_URL=http://backend:9000); the browser never calls Medusa.
 */
const BACKEND_URL = () => process.env.MEDUSA_BACKEND_URL || "http://localhost:9000";
const PUBLISHABLE_KEY = () =>
  process.env.MEDUSA_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "";

export class MedusaError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "MedusaError";
  }
}

type Query = Record<string, string | number | string[] | undefined>;

function toSearch(query?: Query) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => params.append(`${key}[]`, v));
    else params.set(key, String(value));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

export async function medusa<T>(
  path: string,
  init: { method?: "GET" | "POST" | "DELETE"; query?: Query; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(`${BACKEND_URL()}${path}${toSearch(init.query)}`, {
    method: init.method ?? "GET",
    headers: {
      "x-publishable-api-key": PUBLISHABLE_KEY(),
      ...(init.body ? { "content-type": "application/json" } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  if (!res.ok) {
    let message = res.statusText;
    try {
      message = ((await res.json()) as { message?: string }).message ?? message;
    } catch {}
    throw new MedusaError(`Medusa ${init.method ?? "GET"} ${path}: ${message}`, res.status);
  }
  return (await res.json()) as T;
}
