"use client";

import Link from "next/link";

export default function StoreError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-cherry">Something went wrong</h1>
      <p className="mt-3">We couldn’t load this page. Please try again in a moment.</p>
      <div className="mt-8 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-cherry px-6 py-3 font-bold tracking-wider text-white uppercase hover:bg-chocolate"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border-[1.5px] border-chocolate px-6 py-3 font-bold tracking-wider uppercase">
          Home
        </Link>
      </div>
    </div>
  );
}
