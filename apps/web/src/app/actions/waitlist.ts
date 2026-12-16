"use server";

import { z } from "zod";
import { getDb } from "@/lib/db";
import { waitlist } from "@/lib/db/schema";

export type WaitlistState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; message: string };

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email."),
  name: z.string().trim().max(80).optional(),
  // Egyptian mobile: 01X XXXX XXXX, optionally with +20 / 0020
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, ""))
    .refine((v) => v === "" || /^(\+20|0020|0)?1[0125]\d{8}$/.test(v), "Please enter a valid Egyptian mobile number.")
    .optional(),
  source: z.enum(["coming-soon", "footer", "bag"]).catch("coming-soon"),
});

export async function joinWaitlist(_prev: WaitlistState, formData: FormData): Promise<WaitlistState> {
  // Honeypot: bots fill hidden fields, people don't.
  if (formData.get("company")) return { status: "success" };

  const parsed = schema.safeParse({
    email: formData.get("email") ?? "",
    name: formData.get("name") || undefined,
    phone: formData.get("phone") || undefined,
    source: formData.get("source"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const db = getDb();
  if (!db) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[waitlist] DATABASE_URL not set — would save:", parsed.data);
      return { status: "success" };
    }
    console.error("[waitlist] DATABASE_URL is not configured");
    return { status: "error", message: "Something went wrong. Please try again later." };
  }

  try {
    await db
      .insert(waitlist)
      .values({ ...parsed.data, phone: parsed.data.phone || null })
      .onConflictDoNothing({ target: waitlist.email });
    return { status: "success" };
  } catch (err) {
    console.error("[waitlist] insert failed", err);
    return { status: "error", message: "Something went wrong. Please try again later." };
  }
}
