"use client";

import { useEffect, useState } from "react";
import { FREE_LIMIT } from "@/lib/constants";
import { remainingQuota, useRoomAIStore } from "@/lib/store";
import { getUsage } from "@/lib/api";

export function UsagePill() {
  const usageCount = useRoomAIStore((s) => s.usageCount);
  const setUsageCount = useRoomAIStore((s) => s.setUsageCount);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const controller = new AbortController();
    getUsage(controller.signal).then((usage) => {
      if (usage && typeof usage.used === "number") {
        setUsageCount(usage.used);
      }
    });
    return () => controller.abort();
  }, [setUsageCount]);

  if (!mounted) return null;

  const remaining = remainingQuota(usageCount);
  const depleted = remaining === 0;

  return (
    <span
      className={`hidden rounded-full border px-3 py-1 text-xs font-medium sm:inline-flex ${
        depleted
          ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          : "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
      }`}
      aria-live="polite"
    >
      {remaining}/{FREE_LIMIT} free uses left
    </span>
  );
}
