import type { Metadata } from "next";
import { Dropzone } from "@/components/dashboard/Dropzone";
import { StyleSelector } from "@/components/dashboard/StyleSelector";
import { UsageIndicator } from "@/components/dashboard/UsageIndicator";
import { GenerateButton } from "@/components/dashboard/GenerateButton";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Upload a room photo, pick a style, and generate with AI.",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl dark:text-white">
          Redesign your room
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Upload a photo, choose a style, and let AI do the staging.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="animate-fade-in-up">
          <Dropzone />
        </div>

        <aside className="flex flex-col gap-6 animate-fade-in-up">
          <StyleSelector />
          <UsageIndicator />
          <GenerateButton />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            By generating, you agree to our terms. Your image is sent to our
            AI backend and not stored permanently.
          </p>
        </aside>
      </div>
    </section>
  );
}
