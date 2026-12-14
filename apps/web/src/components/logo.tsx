/**
 * Temporary text logo. Replace with the official SVG from the brand designer
 * (public/brand/saf-logo.svg) once available — brand rules forbid changing the font.
 */
export function Logo({ tone = "brown", className = "" }: { tone?: "brown" | "white"; className?: string }) {
  const color = tone === "brown" ? "text-chocolate" : "text-white";
  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <span className={`font-script text-7xl leading-none sm:text-8xl ${color} logo-outline`}>SAF</span>
      {/* Brand rule: tagline always on a plain stripe, never over stripes */}
      <span
        className={`mt-2 px-3 py-1 text-[10px] font-bold tracking-[0.18em] sm:text-sm ${color} ${tone === "brown" ? "bg-ice" : "bg-chocolate"}`}
      >
        EVERYDAY JUST GOT ELEVATED
      </span>
    </div>
  );
}
