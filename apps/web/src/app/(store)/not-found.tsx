import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-bold text-cherry">We couldn’t find that page</h1>
      <p className="mt-3">It may have sold out or moved.</p>
      <Link
        href="/shop"
        className="mt-8 inline-block rounded-full bg-cherry px-7 py-3 font-bold tracking-wider text-white uppercase hover:bg-chocolate"
      >
        Back to the shop
      </Link>
    </div>
  );
}
