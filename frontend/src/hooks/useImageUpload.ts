"use client";

import { useCallback } from "react";
import toast from "react-hot-toast";
import { useRoomAIStore } from "@/lib/store";
import { validateImageFile } from "@/lib/validate";

export function useImageUpload() {
  const setUploadedImage = useRoomAIStore((s) => s.setUploadedImage);
  const setGeneratedUrl = useRoomAIStore((s) => s.setGeneratedUrl);
  const uploadedImage = useRoomAIStore((s) => s.uploadedImage);

  const handleFiles = useCallback(
    (files: FileList | File[] | null) => {
      if (!files || files.length === 0) return;
      const file = Array.isArray(files) ? files[0] : files.item(0);
      if (!file) return;

      const result = validateImageFile(file);
      if (!result.ok) {
        toast.error(result.reason);
        return;
      }

      // Revoke any previous object URL
      if (uploadedImage?.preview) {
        try {
          URL.revokeObjectURL(uploadedImage.preview);
        } catch {
          /* noop */
        }
      }

      const preview = URL.createObjectURL(file);
      setUploadedImage({ file, preview });
      setGeneratedUrl(null);
      toast.success("Image ready");
    },
    [setUploadedImage, setGeneratedUrl, uploadedImage?.preview]
  );

  const clear = useCallback(() => {
    if (uploadedImage?.preview) {
      try {
        URL.revokeObjectURL(uploadedImage.preview);
      } catch {
        /* noop */
      }
    }
    setUploadedImage(null);
    setGeneratedUrl(null);
  }, [setUploadedImage, setGeneratedUrl, uploadedImage?.preview]);

  return { handleFiles, clear };
}
