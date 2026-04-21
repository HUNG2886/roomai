import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { StyleId } from "./constants";
import { FREE_LIMIT } from "./constants";

export type UploadedImage = {
  file: File;
  preview: string;
  width?: number;
  height?: number;
};

type RoomAIState = {
  uploadedImage: UploadedImage | null;
  generatedUrl: string | null;
  selectedStyle: StyleId;
  usageCount: number;
  setUploadedImage: (image: UploadedImage | null) => void;
  setGeneratedUrl: (url: string | null) => void;
  setSelectedStyle: (style: StyleId) => void;
  incrementUsage: () => void;
  setUsageCount: (n: number) => void;
  resetUsage: () => void;
  reset: () => void;
};

export const useRoomAIStore = create<RoomAIState>()(
  persist(
    (set) => ({
      uploadedImage: null,
      generatedUrl: null,
      selectedStyle: "modern",
      usageCount: 0,
      setUploadedImage: (image) => set({ uploadedImage: image }),
      setGeneratedUrl: (url) => set({ generatedUrl: url }),
      setSelectedStyle: (style) => set({ selectedStyle: style }),
      incrementUsage: () =>
        set((state) => ({ usageCount: state.usageCount + 1 })),
      setUsageCount: (n) =>
        set({ usageCount: Math.max(0, Math.floor(n)) }),
      resetUsage: () => set({ usageCount: 0 }),
      reset: () =>
        set({
          uploadedImage: null,
          generatedUrl: null,
        }),
    }),
    {
      name: "roomai-store",
      storage: createJSONStorage(() => localStorage),
      // Only persist usage + style. File and preview URLs are ephemeral.
      partialize: (state) => ({
        usageCount: state.usageCount,
        selectedStyle: state.selectedStyle,
      }),
    }
  )
);

export function remainingQuota(used: number): number {
  return Math.max(0, FREE_LIMIT - used);
}
