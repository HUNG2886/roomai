"use client";

import { Loader2, Wand2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useGenerateRoom } from "@/hooks/useGenerateRoom";
import { useRoomAIStore } from "@/lib/store";
import { FREE_LIMIT } from "@/lib/constants";

export function GenerateButton() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { run, loading } = useGenerateRoom();
  const uploadedImage = useRoomAIStore((s) => s.uploadedImage);
  const usageCount = useRoomAIStore((s) => s.usageCount);

  const quotaReached = mounted && usageCount >= FREE_LIMIT;
  const disabled = !uploadedImage || loading || quotaReached;

  const onClick = async () => {
    const url = await run();
    if (url) router.push("/result");
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="btn-primary w-full py-3 text-base"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Generating…
        </>
      ) : (
        <>
          <Wand2 className="h-4 w-4" aria-hidden />
          {quotaReached ? "Upgrade to continue" : "Generate"}
        </>
      )}
    </button>
  );
}
