import axios, { AxiosError } from "axios";
import type { StyleId } from "./constants";

const baseURL = process.env.NEXT_PUBLIC_API_URL ?? "";

export const api = axios.create({
  baseURL,
  timeout: 30_000,
});

export type UsageInfo = {
  used: number;
  limit: number;
  remaining: number;
};

export type GenerateRoomResponse = {
  /** URL of the generated image */
  url: string;
  /** Optional backend-provided remaining quota (if available) */
  remainingQuota?: number;
  /** Optional id for tracking */
  id?: string;
  /** Full usage snapshot from backend, when available */
  usage?: UsageInfo;
};

type GenerateSubmitResponse = {
  success?: boolean;
  status?: "processing" | "done" | "failed";
  job_id?: string;
  image_url?: string;
  cached?: boolean;
  usage?: UsageInfo;
  error?: string;
  // tolerated aliases from older/alt backends:
  url?: string;
  resultUrl?: string;
  result_url?: string;
  output?: string | string[];
  id?: string;
  remainingQuota?: number;
};

type ResultResponse = {
  success?: boolean;
  status: "processing" | "done" | "failed" | "not_found";
  image_url?: string;
  error?: string;
  prediction_id?: string;
  completed_at?: string;
};

function extractUrl(data: GenerateSubmitResponse | ResultResponse): string | undefined {
  const d = data as GenerateSubmitResponse;
  if (d.image_url) return d.image_url;
  if (d.url) return d.url;
  if (d.resultUrl) return d.resultUrl;
  if (d.result_url) return d.result_url;
  if (Array.isArray(d.output)) return d.output[0];
  if (typeof d.output === "string") return d.output;
  return undefined;
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const body = err.response?.data as
      | { message?: string; error?: string }
      | undefined;
    return body?.message || body?.error || err.message || "Request failed";
  }
  if (err instanceof Error) return err.message;
  return "Request failed";
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function pollResult(
  jobId: string,
  signal?: AbortSignal,
  opts: { maxMs?: number; initialDelayMs?: number; maxDelayMs?: number } = {}
): Promise<string> {
  const maxMs = opts.maxMs ?? 120_000;
  const initial = opts.initialDelayMs ?? 2_000;
  const max = opts.maxDelayMs ?? 5_000;
  const start = Date.now();
  let delay = initial;

  while (Date.now() - start < maxMs) {
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }

    let data: ResultResponse | undefined;
    try {
      const res = await api.get<ResultResponse>(`/api/result/${jobId}`, {
        signal,
      });
      data = res.data;
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 404) {
        throw new Error("Job not found or expired. Please try again.");
      }
      throw new Error(extractErrorMessage(err));
    }

    if (data?.status === "done") {
      const url = extractUrl(data);
      if (!url) throw new Error("Backend reported done but returned no image URL.");
      return url;
    }
    if (data?.status === "failed") {
      throw new Error(data.error || "Generation failed on the server.");
    }

    await sleep(delay, signal);
    delay = Math.min(max, Math.round(delay * 1.25));
  }

  throw new Error("Timed out waiting for the image. Please try again.");
}

export async function generateRoom(params: {
  image: File;
  style: StyleId;
  signal?: AbortSignal;
}): Promise<GenerateRoomResponse> {
  if (!baseURL) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is not set. Add it to .env.local or Vercel env."
    );
  }

  const form = new FormData();
  form.append("image", params.image);
  form.append("style", params.style);

  let submitData: GenerateSubmitResponse;
  let submitStatus: number;
  try {
    const res = await api.post<GenerateSubmitResponse>(
      "/api/generate-room",
      form,
      { signal: params.signal }
    );
    submitData = res.data;
    submitStatus = res.status;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }

  const usage = submitData.usage;
  const remainingQuota =
    submitData.remainingQuota ?? usage?.remaining;

  // Cache hit or legacy sync response: the image URL is already present.
  const immediateUrl = extractUrl(submitData);
  if (
    immediateUrl &&
    (submitData.status === "done" || submitStatus === 200 || !submitData.job_id)
  ) {
    return {
      url: immediateUrl,
      remainingQuota,
      id: submitData.job_id ?? submitData.id,
      usage,
    };
  }

  // Async path: poll the result endpoint until done.
  const jobId = submitData.job_id;
  if (!jobId) {
    throw new Error("Backend did not return a job id.");
  }

  const url = await pollResult(jobId, params.signal);

  return {
    url,
    remainingQuota,
    id: jobId,
    usage,
  };
}

export type GetUsageResponse = UsageInfo & {
  ip?: string;
  resetInSeconds?: number;
  resetAt?: string;
};

export async function getUsage(
  signal?: AbortSignal
): Promise<GetUsageResponse | null> {
  if (!baseURL) return null;
  try {
    const { data } = await api.get<
      GetUsageResponse & { success?: boolean }
    >("/usage", { signal });
    return {
      used: Number(data.used ?? 0),
      limit: Number(data.limit ?? 0),
      remaining: Number(data.remaining ?? 0),
      ip: data.ip,
      resetInSeconds: data.resetInSeconds,
      resetAt: data.resetAt,
    };
  } catch {
    return null;
  }
}
