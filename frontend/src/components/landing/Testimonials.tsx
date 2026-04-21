import { Star } from "lucide-react";

const REVIEWS = [
  {
    name: "Minh Anh",
    role: "Homeowner, HCMC",
    quote:
      "I took a photo of my living room and got a stunning minimalist redesign in 10 seconds. Sold me on rearranging my furniture.",
  },
  {
    name: "Ethan R.",
    role: "Realtor",
    quote:
      "Virtual staging used to cost me $50 per photo. RoomAI pays for itself on the first listing.",
  },
  {
    name: "Sara K.",
    role: "Interior designer",
    quote:
      "I use it to show clients 3 directions in under a minute. The Japanese style preset is my favorite.",
  },
];

export function Testimonials() {
  return (
    <section
      id="testimonials"
      className="bg-slate-50 py-20 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl dark:text-white">
            Loved by designers and homeowners
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Early feedback from our beta users.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <blockquote key={r.name} className="card p-6">
              <div
                className="flex gap-1 text-amber-400"
                aria-label="5 out of 5 stars"
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" aria-hidden />
                ))}
              </div>
              <p className="mt-3 text-slate-700 dark:text-slate-200">
                &ldquo;{r.quote}&rdquo;
              </p>
              <footer className="mt-4">
                <cite className="block text-sm font-semibold not-italic text-slate-900 dark:text-white">
                  {r.name}
                </cite>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {r.role}
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
