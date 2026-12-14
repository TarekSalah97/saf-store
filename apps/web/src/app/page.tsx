import { Logo } from "@/components/logo";
import { WaitlistForm } from "@/components/waitlist-form";

const pillars = [
  { n: "01", title: "Comfort first", body: "Soft yarns, easy shapes, nothing that fights the body." },
  { n: "02", title: "Considered", body: "Clean necklines, balanced proportions, one signature detail." },
  { n: "03", title: "Made to repeat", body: "Core styles return in new colours, so a wardrobe builds slowly." },
];

export default function ComingSoon() {
  return (
    <>
      <div className="bg-chocolate py-2 text-center text-xs tracking-widest text-white uppercase">
        First drop · March 2027 · Made in Egypt
      </div>

      <main className="stripes-frame flex-1 px-3 py-3 sm:px-6 sm:py-6">
        <div className="mx-auto flex max-w-5xl flex-col bg-white">
          <header className="stripes-light flex justify-center py-10 sm:py-14">
            <div className="bg-ice/0 px-6">
              <Logo />
            </div>
          </header>

          <section className="grid gap-10 px-6 py-12 sm:px-12 md:grid-cols-2 md:items-center">
            <div>
              <p className="mb-3 inline-block rounded-full bg-cherry px-4 py-1 text-xs tracking-widest text-white uppercase">
                Coming soon
              </p>
              <h1 className="text-3xl leading-tight font-bold text-cherry sm:text-4xl">
                Dress the everyday, softly.
              </h1>
              <p className="mt-4 leading-relaxed">
                Knitwear for women who move through a full day — work, errands, evenings out. Six hero
                pieces, three colourways, a limited first drop.
              </p>
            </div>
            <div className="rounded-3xl bg-ice p-6 sm:p-8">
              <h2 className="mb-1 text-lg font-bold">Be first in line</h2>
              <p className="mb-5 text-sm">Get early access and pre-order before the drop sells out.</p>
              <WaitlistForm />
            </div>
          </section>

          <section className="grid gap-px border-t-4 border-cherry bg-ice sm:grid-cols-3">
            {pillars.map((p) => (
              <div key={p.n} className="bg-white p-6 sm:p-8">
                <span className="text-sm text-cherry">{p.n}</span>
                <h3 className="mt-1 font-bold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed">{p.body}</p>
              </div>
            ))}
          </section>

          <footer className="bg-chocolate px-6 py-6 text-center text-xs tracking-wider text-white">
            © SAF · Alexandria, Egypt
          </footer>
        </div>
      </main>
    </>
  );
}
