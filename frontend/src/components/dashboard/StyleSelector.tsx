"use client";

import { STYLES, type StyleId } from "@/lib/constants";
import { useRoomAIStore } from "@/lib/store";
import { cn } from "@/lib/cn";

export function StyleSelector() {
  const selected = useRoomAIStore((s) => s.selectedStyle);
  const setSelected = useRoomAIStore((s) => s.setSelectedStyle);

  return (
    <div>
      <label className="block text-sm font-medium text-slate-900 dark:text-white">
        Style
      </label>
      <div
        role="radiogroup"
        aria-label="Design style"
        className="mt-3 grid grid-cols-2 gap-2"
      >
        {STYLES.map((s) => {
          const active = s.id === selected;
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(s.id as StyleId)}
              className={cn(
                "rounded-xl border p-3 text-left transition",
                active
                  ? "border-brand-500 bg-brand-50 ring-1 ring-brand-500 dark:bg-brand-950/30"
                  : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
              )}
            >
              <span className="block text-sm font-semibold text-slate-900 dark:text-white">
                {s.label}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                {s.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
