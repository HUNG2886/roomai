import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-4xl px-4">
        <div className="card overflow-hidden bg-gradient-to-br from-brand-600 to-brand-800 p-10 text-center text-white dark:border-transparent">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Ready to see your room reimagined?
          </h2>
          <p className="mt-3 text-brand-100">
            First 5 generations are on us.
          </p>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 hover:bg-brand-50"
          >
            Upload your room
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
