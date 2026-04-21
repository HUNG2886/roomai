"use client";

import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import { generateRoom } from "@/lib/api";
import { resizeImageFile } from "@/lib/resizeImage";
import { FREE_LIMIT } from "@/lib/constants";
import { useRoomAIStore } from "@/lib/store";

export function useGenerateRoom() {
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const uploadedImage = useRoomAIStore((s) => s.uploadedImage);
  const selectedStyle = useRoomAIStore((s) => s.selectedStyle);
  const usageCount = useRoomAIStore((s) => s.usageCount);
  const setGeneratedUrl = useRoomAIStore((s) => s.setGeneratedUrl);
  const incrementUsage = useRoomAIStore((s) => s.incrementUsage);
  const setUsageCount = useRoomAIStore((s) => s.setUsageCount);

  const run = useCallback(async (): Promise<string | null> => {
    if (!uploadedImage) {
      toast.error("Please upload an image first.");
      return null;
    }
    if (usageCount >= FREE_LIMIT) {
      toast.error("Free limit reached. Upgrade to Pro.");
      return null;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    const toastId = toast.loading("Generating your new room…");
    try {
      const optimized = await resizeImageFile(uploadedImage.file);
      const { url, usage } = await generateRoom({
        image: optimized,
        style: selectedStyle,
        signal: controller.signal,
      });
      setGeneratedUrl(url);
      if (usage && typeof usage.used === "number") {
        setUsageCount(usage.used);
      } else {
        incrementUsage();
      }
      toast.success("Room generated!", { id: toastId });
      return url;
    } catch (err) {
      if (
        err instanceof DOMException &&
        (err.name === "AbortError" || err.name === "CanceledError")
      ) {
        toast.dismiss(toastId);
        return null;
      }
      const message =
        err instanceof Error ? err.message : "Generation failed";
      const lower = message.toLowerCase();
      if (lower.includes("daily limit") || lower.includes("429")) {
        toast.error("Daily limit reached. Try again tomorrow.", {
          id: toastId,
        });
      } else {
        toast.error(message, { id: toastId });
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [
    uploadedImage,
    selectedStyle,
    usageCount,
    setGeneratedUrl,
    incrementUsage,
    setUsageCount,
  ]);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
  }, []);

  return { run, cancel, loading };
}
