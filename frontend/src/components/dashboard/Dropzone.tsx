"use client";

import { useDropzone } from "react-dropzone";
import { UploadCloud, X } from "lucide-react";
import { useCallback } from "react";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useRoomAIStore } from "@/lib/store";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/constants";
import { cn } from "@/lib/cn";

export function Dropzone() {
  const uploadedImage = useRoomAIStore((s) => s.uploadedImage);
  const { handleFiles, clear } = useImageUpload();

  const onDrop = useCallback(
    (accepted: File[]) => {
      handleFiles(accepted);
    },
    [handleFiles]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      multiple: false,
      maxSize: MAX_FILE_SIZE_BYTES,
      accept: {
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
      },
    });

  if (uploadedImage) {
    return (
      <div className="card relative overflow-hidden">
        <button
          type="button"
          onClick={clear}
          aria-label="Remove image"
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5 text-slate-700 shadow hover:bg-white dark:bg-slate-900/80 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
        <div className="relative aspect-video w-full bg-slate-100 dark:bg-slate-900">
          {/* eslint-disable-next-line @next/next/no-img-element -- object URL preview */}
          <img
            src={uploadedImage.preview}
            alt="Uploaded room preview"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="flex items-center justify-between p-4 text-sm">
          <span className="truncate text-slate-700 dark:text-slate-200">
            {uploadedImage.file.name}
          </span>
          <span className="shrink-0 text-slate-500 dark:text-slate-400">
            {(uploadedImage.file.size / 1024).toFixed(0)} KB
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "card flex min-h-[280px] cursor-pointer flex-col items-center justify-center border-2 border-dashed p-8 text-center transition",
        isDragActive && !isDragReject
          ? "border-brand-500 bg-brand-50/60 dark:bg-brand-950/20"
          : "border-slate-300 dark:border-slate-700",
        isDragReject && "border-red-400 bg-red-50 dark:bg-red-950/20"
      )}
    >
      <input {...getInputProps()} aria-label="Upload room image" />
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
        <UploadCloud className="h-6 w-6" aria-hidden />
      </span>
      <p className="mt-4 text-base font-medium text-slate-900 dark:text-white">
        {isDragActive
          ? "Drop your image here"
          : "Drag & drop your room photo"}
      </p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        or click to browse
      </p>
      <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
        JPG or PNG · up to {(MAX_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0)}MB
      </p>
      <span className="sr-only">
        Accepted types: {ALLOWED_MIME_TYPES.join(", ")}
      </span>
    </div>
  );
}
