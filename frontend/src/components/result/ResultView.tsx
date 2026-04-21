"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, RotateCcw, ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRoomAIStore } from "@/lib/store";
import { useGenerateRoom } from "@/hooks/useGenerateRoom";
import { Skeleton } from "@/components/Skeleton";
import { FREE_LIMIT, STYLES } from "@/lib/constants";

export function ResultView() {
  const router = useRouter();
  const uploadedImage = useRoomAIStore((s) => s.uploadedImage);
  const generatedUrl = useRoomAIStore((s) => s.generatedUrl);
  const selectedStyle = useRoomAIStore((s) => s.selectedStyle);
  const usageCount = useRoomAIStore((s) => s.usageCount);
  const { run, loading } = useGenerateRoom();

  const [mounted, setMounted] = useState(false);
  const [downloading, setDownloading] = useState(false);
  useEffect(() => setMounted(true), []);

  if (mounted && !uploadedImage && !generatedUrl) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Nothing to show yet
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Upload a room photo in the dashboard first.
        </p>
        <Link href="/dashboard" className="btn-primary mt-6 px-6 py-3">
          Go to dashboard
        </Link>
      </div>
    );
  }

  const styleLabel =
    STYLES.find((s) => s.id === selectedStyle)?.label ?? selectedStyle;

  const onDownload = async () => {
    if (!generatedUrl) return;
    setDownloading(true);
    try {
      const res = await fetch(generatedUrl, { mode: "cors" });
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `roomai-${selectedStyle}-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      window.open(generatedUrl, "_blank", "noopener");
      toast.error("Direct download blocked — opened in new tab instead.");
    } finally {
      setDownloading(false);
    }
  };

  const onRegenerate = async () => {
    const url = await run();
    if (!url) return;
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 md:py-16">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to dashboard
        </Link>
        {mounted && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {Math.max(0, FREE_LIMIT - usageCount)}/{FREE_LIMIT} free uses left
          </span>
        )}
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl dark:text-white">
        Your AI redesign
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Style: <span className="font-medium">{styleLabel}</span>
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <figure className="card overflow-hidden">
          <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-900">
            {uploadedImage ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={uploadedImage.preview}
                alt="Before"
                className="h-full w-full object-contain"
              />
            ) : (
              <Skeleton className="h-full w-full" />
            )}
            <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
              Before
            </span>
          </div>
        </figure>

        <figure className="card overflow-hidden">
          <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-900">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : generatedUrl ? (
              <Image
                src={generatedUrl}
                alt="After — AI redesigned"
                fill
                unoptimized
                className="animate-fade-in-up object-contain"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            ) : (
              <Skeleton className="h-full w-full" />
            )}
            <span className="absolute left-3 top-3 rounded-md bg-brand-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
              After
            </span>
          </div>
        </figure>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onDownload}
          disabled={!generatedUrl || downloading || loading}
          className="btn-primary"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Download className="h-4 w-4" aria-hidden />
          )}
          Download
        </button>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={loading || !uploadedImage}
          className="btn-secondary"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <RotateCcw className="h-4 w-4" aria-hidden />
          )}
          Regenerate
        </button>
      </div>
    </section>
  );
}
