import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Size guide",
  description: "Find your SAF size: body measurements in cm, how to measure, and fit notes.",
};

/*
 * OWNER TO CONFIRM: placeholder body measurements (cm), extended from the seed example
 * (S 86 / M 92 / L 98 bust). Replace with SAF's real pattern measurements before launch.
 * Per-product notes can be added in the dashboard as product metadata `size_chart`.
 */
const SIZES = [
  { size: "XS", eu: "34", bust: "80–84", waist: "62–66", hips: "86–90" },
  { size: "S", eu: "36", bust: "84–88", waist: "66–70", hips: "90–94" },
  { size: "M", eu: "38", bust: "88–94", waist: "70–76", hips: "94–100" },
  { size: "L", eu: "40", bust: "94–100", waist: "76–82", hips: "100–106" },
  { size: "XL", eu: "42", bust: "100–106", waist: "82–88", hips: "106–112" },
];

const steps = [
  { title: "Bust", body: "Around the fullest part of your chest, keeping the tape level under your arms." },
  { title: "Waist", body: "Around the narrowest part of your waist, usually just above the belly button." },
  { title: "Hips", body: "Around the fullest part of your hips, with your feet together." },
];

export default function SizeGuidePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-bold text-cherry sm:text-4xl">Size guide</h1>
      <p className="mt-3 max-w-2xl leading-relaxed">
        Our knits are cut for an easy, relaxed fit. Measurements below are body measurements in centimetres. If you’re
        between sizes, take the smaller size for a neater fit or the larger one for a looser, cosier feel.
      </p>

      <div className="mt-8 overflow-x-auto rounded-2xl border-2 border-ice">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="bg-ice">
            <tr>
              <th scope="col" className="px-4 py-3">Size</th>
              <th scope="col" className="px-4 py-3">EU</th>
              <th scope="col" className="px-4 py-3">Bust (cm)</th>
              <th scope="col" className="px-4 py-3">Waist (cm)</th>
              <th scope="col" className="px-4 py-3">Hips (cm)</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((s) => (
              <tr key={s.size} className="border-t border-ice">
                <th scope="row" className="px-4 py-3 font-bold text-cherry">{s.size}</th>
                <td className="px-4 py-3">{s.eu}</td>
                <td className="px-4 py-3">{s.bust}</td>
                <td className="px-4 py-3">{s.waist}</td>
                <td className="px-4 py-3">{s.hips}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 text-2xl font-bold">How to measure</h2>
      <p className="mt-2 text-sm">Use a soft tape measure over light clothing. Keep the tape snug but not tight.</p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="rounded-2xl bg-ice p-5">
            <span className="text-sm text-cherry">0{i + 1}</span>
            <h3 className="mt-1 font-bold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed">{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 rounded-3xl bg-chocolate p-6 text-white sm:p-8">
        <h2 className="text-lg font-bold">Still not sure?</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/85">
          Each product page has fit notes for that piece. Knitwear has natural stretch, so most pieces fit a range of
          shapes comfortably.
        </p>
        <Link
          href="/shop"
          className="mt-5 inline-block rounded-full bg-white px-6 py-2.5 text-sm font-bold tracking-wider text-chocolate uppercase hover:bg-ice"
        >
          Back to the shop
        </Link>
      </div>
    </div>
  );
}
