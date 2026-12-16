"use client";

import { useActionState, useId } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";

const initial: WaitlistState = { status: "idle" };

/** Full form on the coming-soon page; `compact` asks for the email only (footer, bag). */
export function WaitlistForm({
  source = "coming-soon",
  compact = false,
}: {
  source?: "coming-soon" | "footer" | "bag";
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState(joinWaitlist, initial);
  const id = useId();

  if (state.status === "success") {
    return (
      <p role="status" className="rounded-full bg-cherry px-6 py-3 text-center text-white">
        You&apos;re on the list. We&apos;ll tell you first when the drop goes live.
      </p>
    );
  }

  return (
    <form action={action} className="flex w-full flex-col gap-3" noValidate>
      <input type="hidden" name="source" value={source} />
      {!compact && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="sr-only" htmlFor={`${id}-name`}>Name</label>
          <input id={`${id}-name`} name="name" placeholder="Your name" autoComplete="name" className="field" />
          <label className="sr-only" htmlFor={`${id}-phone`}>Mobile (optional)</label>
          <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" placeholder="Mobile" autoComplete="tel" className="field" />
        </div>
      )}
      <label className="sr-only" htmlFor={`${id}-email`}>Email</label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        required
        placeholder="Email address"
        autoComplete="email"
        className="field text-chocolate"
      />
      {/* honeypot */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button
        type="submit"
        disabled={pending}
        className={`rounded-full bg-cherry px-6 py-3 font-bold tracking-wider text-white uppercase transition disabled:opacity-60 ${
          source === "footer" ? "hover:bg-white hover:text-cherry" : "hover:bg-chocolate"
        }`}
      >
        {pending ? "Joining…" : compact ? "Join the list" : "Join the waitlist"}
      </button>
      {state.status === "error" && (
        <p role="alert" className={`text-sm ${source === "footer" ? "text-ice" : "text-cherry"}`}>{state.message}</p>
      )}
    </form>
  );
}
