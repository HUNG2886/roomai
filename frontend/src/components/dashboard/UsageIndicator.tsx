"use client";

import { useEffect, useState } from "react";
import { FREE_LIMIT } from "@/lib/constants";
import { remainingQuota, useRoomAIStore } from "@/lib/store";
import { getUsage } from "@/lib/api";

export function UsageIndicator() {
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

  const remaining = mounted ? remainingQuota(usageCount) : FREE_LIMIT;
  const pct = mounted ? Math.round((usageCount / FREE_LIMIT) * 100) : 0;
  const depleted = remaining === 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-900 dark:text-white">
          Usage
        </span>
        <span
          className={
            depleted
              ? "text-red-600 dark:text-red-400"
              : "text-slate-600 dark:text-slate-300"
          }
        >
          {remaining}/{FREE_LIMIT} free uses left
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={FREE_LIMIT}
        aria-valuenow={mounted ? usageCount : 0}
      >
        <div
          className={`h-full transition-all ${
            depleted ? "bg-red-500" : "bg-brand-600"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {depleted && (
        <p className="mt-2 text-xs text-red-600 dark:text-red-400">
          You&rsquo;ve used all free generations. Upgrade to Pro for unlimited
          runs.
        </p>
      )}
    </div>
  );
}
