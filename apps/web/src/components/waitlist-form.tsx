"use client";

import { useActionState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";

const initial: WaitlistState = { status: "idle" };

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  if (state.status === "success") {
    return (
      <p role="status" className="rounded-full bg-cherry px-6 py-3 text-center text-white">
        You&apos;re on the list. We&apos;ll tell you first when the drop goes live.
      </p>
    );
  }

  return (
    <form action={action} className="flex w-full flex-col gap-3" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="sr-only" htmlFor="name">Name</label>
        <input id="name" name="name" placeholder="Your name" autoComplete="name" className="field" />
        <label className="sr-only" htmlFor="phone">Mobile (optional)</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" placeholder="Mobile" autoComplete="tel" className="field" />
      </div>
      <label className="sr-only" htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required placeholder="Email address" autoComplete="email" className="field" />
      {/* honeypot */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-cherry px-6 py-3 font-bold tracking-wider text-white uppercase transition hover:bg-chocolate disabled:opacity-60"
      >
        {pending ? "Joining…" : "Join the waitlist"}
      </button>
      {state.status === "error" && (
        <p role="alert" className="text-sm text-cherry">{state.message}</p>
      )}
    </form>
  );
}
