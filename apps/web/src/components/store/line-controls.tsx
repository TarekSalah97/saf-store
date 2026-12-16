"use client";

import { useActionState } from "react";
import { updateLine } from "@/app/actions/cart";

const round = "grid h-10 w-10 place-items-center rounded-full text-lg hover:bg-ice disabled:opacity-30";

/** Quantity −/+ and Remove for one bag line, with a message when there isn't enough stock. */
export function LineControls({ lineId, quantity }: { lineId: string; quantity: number }) {
  const [error, action, pending] = useActionState(updateLine, null);
  return (
    <form action={action} className="mt-auto pt-3">
      <input type="hidden" name="lineId" value={lineId} />
      <div className="flex items-center justify-between">
        <div className="flex items-center rounded-full border-[1.5px] border-chocolate">
          <button name="quantity" value={quantity - 1} aria-label="Decrease quantity" disabled={pending} className={round}>
            −
          </button>
          <span className="w-6 text-center text-sm" aria-label="Quantity">
            {quantity}
          </span>
          <button
            name="quantity"
            value={quantity + 1}
            aria-label="Increase quantity"
            disabled={pending || quantity >= 10}
            className={round}
          >
            +
          </button>
        </div>
        <button
          name="quantity"
          value={0}
          disabled={pending}
          className="py-2.5 pl-3 text-sm underline underline-offset-4 hover:text-cherry"
        >
          Remove
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-cherry">
          {error}
        </p>
      )}
    </form>
  );
}
