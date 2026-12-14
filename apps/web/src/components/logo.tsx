/* eslint-disable @next/next/no-img-element -- static SVG; next/image adds nothing here */

/**
 * Official SAF logo, extracted as vectors from the brand book (Freestyle Script wordmark
 * with outline + Cascadia Code Bold tagline). Files live in public/brand/.
 *
 * Brand rules: brown logo on light stripes, white logo on dark stripes; always keep the
 * outline; never stretch, rotate, recolour or re-typeset it. Minimum width 60px.
 */
type Props = {
  /** "light" = brown logo for light backgrounds, "dark" = white logo for dark stripes */
  variant?: "light" | "dark"
  /** Wordmark only (no tagline) for small spaces like the header */
  compact?: boolean
  className?: string
  priority?: boolean
}

export function Logo({ variant = "light", compact = false, className = "", priority = false }: Props) {
  const src = compact
    ? `/brand/saf-wordmark-${variant === "light" ? "brown" : "white"}.svg`
    : `/brand/saf-logo-${variant}.svg`
  return (
    <img
      src={src}
      alt="SAF — Everyday just got elevated"
      className={`h-auto select-none ${className}`}
      draggable={false}
      fetchPriority={priority ? "high" : undefined}
    />
  )
}
