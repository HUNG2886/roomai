import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(47,124,254,0.18),transparent)]"
      />
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-16 text-center md:pb-28 md:pt-24">
        <div className="inline-flex animate-fade-in-up items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-brand-500" aria-hidden />
          AI Interior Redesign
        </div>
        <h1 className="mt-6 animate-fade-in-up text-4xl font-bold tracking-tight text-slate-900 md:text-6xl dark:text-white">
          Transform your room with AI
          <span className="block bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
            in seconds
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl animate-fade-in-up text-lg text-slate-600 dark:text-slate-300">
          Upload a photo of your room. Pick a style. Get a photorealistic
          redesign — same layout, brand new vibe.
        </p>
        <div className="mt-8 flex animate-fade-in-up flex-wrap items-center justify-center gap-3">
          <Link href="/dashboard" className="btn-primary px-6 py-3 text-base">
            Upload image
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="#pricing" className="btn-secondary px-6 py-3 text-base">
            See pricing
          </Link>
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          No credit card required · 5 free generations
        </p>
      </div>
    </section>
  );
}
