import Image from "next/image";

const SHOWCASE = [
  {
    before:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=70",
    after:
      "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=70",
    style: "Minimalist",
  },
  {
    before:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=70",
    after:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=70",
    style: "Modern",
  },
  {
    before:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=70",
    after:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=70",
    style: "Luxury",
  },
];

export function BeforeAfter() {
  return (
    <section id="features" className="bg-slate-50 py-20 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl dark:text-white">
            Before &amp; after, in seconds
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Real rooms, AI-redesigned. Keep the walls, change the furniture.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SHOWCASE.map((item) => (
            <figure
              key={item.style}
              className="card overflow-hidden p-3 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <div className="grid grid-cols-2 gap-2">
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                  <Image
                    src={item.before}
                    alt={`${item.style} — before`}
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Before
                  </span>
                </div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
                  <Image
                    src={item.after}
                    alt={`${item.style} — after`}
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover"
                  />
                  <span className="absolute left-2 top-2 rounded-md bg-brand-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    After
                  </span>
                </div>
              </div>
              <figcaption className="mt-3 px-1 text-sm font-medium text-slate-700 dark:text-slate-200">
                Style: {item.style}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
