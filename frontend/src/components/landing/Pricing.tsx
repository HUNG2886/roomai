import Link from "next/link";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "/forever",
    description: "Try AI redesign with no commitment.",
    features: [
      "5 generations / month",
      "All 4 styles",
      "1024px resolution",
      "Email support",
    ],
    cta: "Start free",
    href: "/dashboard",
    featured: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "For designers, realtors, and home owners.",
    features: [
      "Unlimited generations",
      "HD 2048px output",
      "Priority queue",
      "Commercial license",
      "Priority support",
    ],
    cta: "Upgrade to Pro",
    href: "/dashboard",
    featured: true,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-20">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl dark:text-white">
            Simple pricing
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Start free, upgrade when you&rsquo;re ready.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`card relative flex flex-col p-8 ${
                plan.featured
                  ? "border-brand-500 ring-2 ring-brand-500 dark:border-brand-500"
                  : ""
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-8 rounded-full bg-brand-600 px-3 py-1 text-xs font-semibold text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {plan.name}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {plan.description}
              </p>
              <p className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-slate-900 dark:text-white">
                  {plan.price}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {plan.period}
                </span>
              </p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 text-slate-700 dark:text-slate-200"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                      aria-hidden
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`mt-8 w-full ${
                  plan.featured ? "btn-primary" : "btn-secondary"
                } justify-center py-3`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
