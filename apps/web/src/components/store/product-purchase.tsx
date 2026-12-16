"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { addToCart, type AddToCartState } from "@/app/actions/cart";
import type { Product, Variant } from "@/lib/medusa/types";
import {
  formatPrice,
  inStock,
  isColourOption,
  isSizeOption,
  lowStock,
  priceRange,
  productImage,
  swatchFor,
  variantOnSale,
  variantPrice,
} from "@/lib/shop";
import { ProductImage } from "./product-image";

const initial: AddToCartState = { status: "idle" };

/** Value of option `optionId` on a variant. */
const valueOf = (v: Variant, optionId: string) => v.options.find((o) => o.option_id === optionId)?.value;

export function ProductPurchase({ product }: { product: Product }) {
  const colourOpt = product.options.find((o) => isColourOption(o.title));
  const sizeOpt = product.options.find((o) => isSizeOption(o.title));
  // Any other options (rare) are picked like sizes.
  const otherOpts = product.options.filter((o) => o !== colourOpt && o !== sizeOpt);

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const start: Record<string, string> = {};
    // Preselect the first colour that has stock, and any option with a single value.
    const firstAvailable = product.variants.find(inStock) ?? product.variants[0];
    if (colourOpt && firstAvailable) start[colourOpt.id] = valueOf(firstAvailable, colourOpt.id) ?? "";
    for (const o of product.options) if (o.values.length === 1) start[o.id] = o.values[0].value;
    return start;
  });
  const [imageIndex, setImageIndex] = useState(0);
  const [state, action, pending] = useActionState(addToCart, initial);

  const variant = useMemo(
    () =>
      product.options.every((o) => selected[o.id])
        ? product.variants.find((v) => product.options.every((o) => valueOf(v, o.id) === selected[o.id]))
        : undefined,
    [product, selected],
  );

  /** Would choosing `value` for option `optionId` (keeping the other choices) give an in-stock variant? */
  const available = (optionId: string, value: string) =>
    product.variants.some(
      (v) =>
        valueOf(v, optionId) === value &&
        inStock(v) &&
        // only constrain by colour, so sizes grey out per colour without locking the colour row
        (optionId === colourOpt?.id ||
          !colourOpt ||
          !selected[colourOpt.id] ||
          valueOf(v, colourOpt.id) === selected[colourOpt.id]),
    );

  // Images: the selected colour's variant photo first (if set in the dashboard), then the product photos.
  const colourVariant = colourOpt
    ? product.variants.find((v) => valueOf(v, colourOpt.id) === selected[colourOpt.id] && v.thumbnail)
    : undefined;
  const images = [
    ...new Set([colourVariant?.thumbnail, productImage(product), ...product.images.map((i) => i.url)]),
  ].filter((u): u is string => !!u);
  const mainImage = images[Math.min(imageIndex, images.length - 1)] ?? null;

  const range = priceRange(product);
  const price = variant ? variantPrice(variant) : range?.min;
  const missing = product.options.filter((o) => !selected[o.id]).map((o) => o.title.toLowerCase());
  const left = variant ? lowStock(variant) : null;
  const soldOut = variant ? !inStock(variant) : false;

  function choose(optionId: string, value: string) {
    setSelected((s) => {
      const next = { ...s, [optionId]: value };
      // Changing colour: drop a size that isn't available in the new colour.
      if (optionId === colourOpt?.id && sizeOpt && next[sizeOpt.id]) {
        const ok = product.variants.some(
          (v) => valueOf(v, optionId) === value && valueOf(v, sizeOpt.id) === next[sizeOpt.id] && inStock(v),
        );
        if (!ok && sizeOpt.values.length > 1) delete next[sizeOpt.id];
      }
      return next;
    });
    if (optionId === colourOpt?.id) setImageIndex(0);
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-12">
      <div className="-mx-4 sm:mx-0">
        <ProductImage src={mainImage} alt={product.title} priority className="aspect-[4/5] max-h-[60svh] sm:max-h-none sm:rounded-3xl" />
        {images.length > 1 && (
          <ul className="mt-3 grid grid-cols-5 gap-2 px-4 sm:px-0">
            {images.map((src, i) => (
              <li key={src}>
                <button
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`Photo ${i + 1}`}
                  aria-current={i === imageIndex}
                  className={`block w-full overflow-hidden rounded-xl border-2 ${
                    i === imageIndex ? "border-cherry" : "border-transparent"
                  }`}
                >
                  <ProductImage src={src} alt="" className="aspect-square" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="md:pt-4">
        {product.collection && (
          <p className="mb-2 text-xs tracking-widest text-cherry uppercase">{product.collection.title}</p>
        )}
        <h1 className="text-2xl leading-tight font-bold sm:text-4xl">{product.title}</h1>
        {product.subtitle && <p className="mt-1 text-chocolate/80">{product.subtitle}</p>}
        <p className="mt-4 text-xl" aria-live="polite">
          {!variant && range?.varies && "From "}
          {price != null ? formatPrice(price) : "Price coming soon"}
          {variant && variantOnSale(variant) && (
            <s className="ml-2 text-base text-chocolate/50">
              {formatPrice(variant.calculated_price?.original_amount)}
            </s>
          )}
        </p>

        <form action={action} className="mt-6 space-y-6 sm:mt-8">
          {colourOpt && (
            <fieldset>
              <legend className="mb-2 text-sm">
                Colour: <span className="font-bold">{selected[colourOpt.id] || "choose one"}</span>
              </legend>
              <div className="flex flex-wrap gap-3">
                {colourOpt.values.map((val) => {
                  const isSel = selected[colourOpt.id] === val.value;
                  const ok = available(colourOpt.id, val.value);
                  return (
                    <button
                      key={val.id}
                      type="button"
                      onClick={() => choose(colourOpt.id, val.value)}
                      aria-pressed={isSel}
                      aria-label={`${val.value}${ok ? "" : " (sold out)"}`}
                      title={val.value}
                      className={`relative h-11 w-11 rounded-full border border-chocolate/30 ring-offset-2 transition ${
                        isSel ? "ring-2 ring-cherry" : "hover:ring-2 hover:ring-chocolate/30"
                      } ${ok ? "" : "opacity-40"}`}
                      style={{ background: swatchFor(val.value, val.metadata) }}
                    />
                  );
                })}
              </div>
            </fieldset>
          )}

          {[sizeOpt, ...otherOpts].filter((o) => !!o).map((opt) => (
            <fieldset key={opt.id}>
              <div className="mb-2 flex items-baseline justify-between">
                <legend className="text-sm">
                  {opt.title}: <span className="font-bold">{selected[opt.id] || "choose one"}</span>
                </legend>
                {opt === sizeOpt && (
                  <Link href="/size-guide" className="py-1 text-sm underline underline-offset-4 hover:text-cherry">
                    Size guide
                  </Link>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {opt.values.map((val) => {
                  const isSel = selected[opt.id] === val.value;
                  const ok = available(opt.id, val.value);
                  return (
                    <button
                      key={val.id}
                      type="button"
                      onClick={() => choose(opt.id, val.value)}
                      aria-pressed={isSel}
                      disabled={!ok}
                      className={`h-11 min-w-12 rounded-full border-[1.5px] px-4 text-sm transition ${
                        isSel
                          ? "border-cherry bg-cherry text-white"
                          : "border-chocolate hover:border-cherry hover:text-cherry"
                      } disabled:cursor-not-allowed disabled:border-chocolate/20 disabled:text-chocolate/35 disabled:line-through`}
                    >
                      {val.value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <input type="hidden" name="variantId" value={variant?.id ?? ""} />
          <input type="hidden" name="quantity" value="1" />

          {left && (
            <p className="text-sm font-bold text-cherry">
              Only {left} left in this size and colour.
            </p>
          )}

          <button
            type="submit"
            disabled={!variant || soldOut || pending}
            className="w-full rounded-full bg-cherry px-6 py-4 font-bold tracking-wider text-white uppercase transition hover:bg-chocolate disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending
              ? "Adding…"
              : soldOut
                ? "Sold out"
                : variant
                  ? "Add to bag"
                  : `Choose ${missing.join(" and ")}`}
          </button>

          <div aria-live="polite">
            {state.status === "added" && (
              <p className="flex items-center justify-between gap-3 rounded-2xl bg-ice px-5 py-3 text-sm">
                <span>Added to your bag.</span>
                <Link href="/cart" className="font-bold underline underline-offset-4 hover:text-cherry">
                  View bag →
                </Link>
              </p>
            )}
            {state.status === "error" && (
              <p role="alert" className="text-sm text-cherry">
                {state.message}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
