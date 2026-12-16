"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useState, useTransition } from "react";
import { placeOrder, quoteDelivery, type CheckoutState, type Quote } from "@/app/actions/checkout";
import { GOVERNORATES } from "@/lib/egypt";
import { formatPrice } from "@/lib/shop";
import { POLICIES_CONFIRMED } from "@/lib/site";

function Field({
  name,
  label,
  hint,
  error,
  ...input
}: { name: string; label: string; hint?: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={`co-${name}`} className="mb-1.5 block text-sm font-bold">
        {label}
      </label>
      <input
        id={`co-${name}`}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `co-${name}-help` : undefined}
        className="field aria-invalid:border-cherry"
        {...input}
      />
      {(error || hint) && (
        <p id={`co-${name}-help`} className={`mt-1 text-xs ${error ? "text-cherry" : "text-chocolate/75"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function CheckoutForm({ itemTotal, children }: { itemTotal: number; children: React.ReactNode }) {
  const [province, setProvince] = useState("");
  const [latest, setQuote] = useState<Quote | null>(null);
  // A quote for a bag that has since changed is never shown.
  const quote = latest?.itemTotal === itemTotal ? latest : null;
  const [quoteFailed, setQuoteFailed] = useState(false);
  const [quoting, startQuote] = useTransition();
  const [state, submit, pending] = useActionState(async (prev: CheckoutState, data: FormData) => {
    const next = await placeOrder(prev, data);
    if (next?.quote) setQuote(next.quote);
    return next;
  }, {});
  const errors = state?.fields ?? {};

  function chooseProvince(code: string) {
    setProvince(code);
    setQuote(null);
    setQuoteFailed(false);
  }

  // Runs when the governorate changes, and when the bag does: Next.js keeps this form
  // (and what was typed) while the customer goes back to edit the bag.
  useEffect(() => {
    if (!province) return;
    let current = true;
    startQuote(async () => {
      const next = await quoteDelivery(province).catch(() => null);
      if (!current) return;
      setQuote(next);
      setQuoteFailed(!next);
    });
    return () => {
      current = false;
    };
  }, [province, itemTotal]);

  return (
    <form
      // Submitted by hand so React doesn't clear the fields when something needs correcting.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => submit(data));
      }}
      noValidate
      className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-10"
    >
      <div className="space-y-8">
        <fieldset className="space-y-4">
          <legend className="mb-4 text-xl font-bold">Your details</legend>
          <Field name="name" label="Full name" autoComplete="name" error={errors.name} required />
          <Field
            name="phone"
            label="Mobile"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01X XXXX XXXX"
            hint="The courier calls this number before delivery."
            error={errors.phone}
            required
          />
          <Field
            name="email"
            label="Email (optional)"
            type="email"
            autoComplete="email"
            error={errors.email}
          />
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-4 text-xl font-bold">Delivery address</legend>
          <div>
            <label htmlFor="co-province" className="mb-1.5 block text-sm font-bold">
              Governorate
            </label>
            <select
              id="co-province"
              name="province"
              value={province}
              onChange={(e) => chooseProvince(e.target.value)}
              aria-invalid={!!errors.province && !province}
              className="field aria-invalid:border-cherry"
              disabled={quoting || pending}
              required
            >
              <option value="">Choose…</option>
              {GOVERNORATES.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            {errors.province && !province && <p className="mt-1 text-xs text-cherry">{errors.province}</p>}
          </div>
          <Field name="city" label="City or area" autoComplete="address-level2" placeholder="e.g. Smouha" error={errors.city} required />
          <Field
            name="address"
            label="Address"
            autoComplete="street-address"
            placeholder="Street, building, floor, apartment"
            error={errors.address}
            required
          />
          <Field name="note" label="Landmark or delivery note (optional)" maxLength={200} error={errors.note} />
        </fieldset>

        <section className="rounded-2xl border-2 border-cherry p-5">
          <h2 className="font-bold">Cash on delivery</h2>
          <p className="mt-1 text-sm">Pay the courier in cash when your order arrives. No card needed.</p>
        </section>
      </div>

      <aside className="h-fit space-y-5 rounded-3xl bg-ice p-5 sm:p-6 lg:sticky lg:top-24">
        <h2 className="text-xl font-bold">Your order</h2>
        {children}
        <dl className="space-y-2 border-t border-chocolate/20 pt-4 text-sm" aria-live="polite">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatPrice(itemTotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery{quote?.days ? ` (est. ${quote.days})` : ""}</dt>
            <dd>
              {quote ? (quote.shipping ? formatPrice(quote.shipping) : "Free") : quoting ? "…" : "Choose governorate"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-chocolate/20 pt-3 text-lg font-bold">
            <dt>Total</dt>
            <dd>{quote ? formatPrice(quote.total) : "—"}</dd>
          </div>
        </dl>

        <input type="hidden" name="seenTotal" value={quote?.total ?? ""} />
        {/* honeypot */}
        <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        {quoteFailed && (
          <p role="alert" className="text-sm text-cherry">
            We couldn’t work out delivery. Please choose your governorate again.
          </p>
        )}
        {state?.message && (
          <p role="alert" className="text-sm font-bold text-cherry">
            {state.message}
          </p>
        )}
        <button
          type="submit"
          disabled={pending || quoting || (!!province && !quote)}
          className="w-full rounded-full bg-cherry px-6 py-4 font-bold tracking-wider text-white uppercase transition hover:bg-chocolate disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Placing order…" : "Place order"}
        </button>
        {POLICIES_CONFIRMED && (
          <p className="text-center text-xs">
            By ordering you accept our{" "}
            <Link href="/terms" className="underline underline-offset-2">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/returns" className="underline underline-offset-2">
              returns policy
            </Link>
            .
          </p>
        )}
      </aside>
    </form>
  );
}
