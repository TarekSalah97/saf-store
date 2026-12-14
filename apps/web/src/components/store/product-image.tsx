/* eslint-disable @next/next/no-img-element -- images come from Medusa (/static or R2); resizing is done before upload */

/**
 * Product photo, or a branded placeholder while products have no photos yet.
 * `className` should set the aspect ratio (e.g. aspect-[4/5]).
 */
export function ProductImage({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return (
      <div className={`relative grid w-full place-items-center overflow-hidden bg-ice ${className}`} role="img" aria-label={alt}>
        <div className="stripes-light absolute inset-x-0 top-0 h-2 opacity-70" aria-hidden="true" />
        <span className="px-3 text-center text-[10px] tracking-widest text-chocolate/60 uppercase sm:text-xs">Photo coming soon</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`w-full bg-ice object-cover ${className}`}
    />
  );
}
