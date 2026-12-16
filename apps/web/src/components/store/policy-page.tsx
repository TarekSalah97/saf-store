import { POLICIES_CONFIRMED } from "@/lib/site";

/** Layout for text pages. `draft` pages carry a banner until POLICIES_CONFIRMED is true. */
export function TextPage({ title, draft = false, children }: { title: string; draft?: boolean; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      {draft && !POLICIES_CONFIRMED && (
        <p role="note" className="mb-6 rounded-2xl border-2 border-cherry p-4 text-sm">
          <strong>Draft.</strong> This text is waiting for SAF’s approval and isn’t in effect yet.
        </p>
      )}
      <h1 className="text-3xl font-bold text-cherry sm:text-4xl">{title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}
