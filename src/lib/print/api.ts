// Browser side of the print shop API (netlify/functions/print-api.mts), uploads to signed URLs,
// and the variant list (loaded on demand: it's only needed by the designer and the cart).
import { useQuery } from "@tanstack/react-query";
import type { Selection, Variants } from "./catalog";

export class PrintApiError extends Error {}

export async function printApi<T = unknown>(action: string, body: Record<string, unknown> = {}, accessToken?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/.netlify/functions/print-api", {
      method: "POST",
      headers: { "content-type": "application/json", ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}) },
      body: JSON.stringify({ action, ...body }),
    });
  } catch {
    throw new PrintApiError("You seem to be offline. Check your connection and try again.");
  }
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new PrintApiError(j.error ?? `Request failed (${res.status})`);
  return j as T;
}

let variantsPromise: Promise<Record<string, Variants>> | null = null;
export function loadVariants() {
  variantsPromise ??= import("./variants.generated.json").then((m) => (m.default ?? m) as unknown as Record<string, Variants>);
  return variantsPromise;
}
export function useVariants(slug: string | undefined) {
  return useQuery({
    queryKey: ["print", "variants", slug],
    queryFn: async () => (await loadVariants())[slug!] ?? {},
    enabled: !!slug,
    staleTime: Infinity,
  });
}

export type PriceInfo = { uid: string; pricing: "pack" | "unit"; unitPrice: number | null; tiers: { quantity: number; price: number }[] };
export function usePrice(slug: string | undefined, options: Selection | null) {
  return useQuery({
    queryKey: ["print", "price", slug, options],
    queryFn: () => printApi<PriceInfo>("price", { slug, options }),
    enabled: !!slug && !!options,
    staleTime: 10 * 60_000,
    retry: 1,
  });
}

export type ShopConfig = { disabled: string[]; payments: "stripe" | "invoice"; ready: boolean };
export function useShopConfig() {
  return useQuery({ queryKey: ["print", "config"], queryFn: () => printApi<ShopConfig>("config"), staleTime: 5 * 60_000 });
}

/** Upload a file to the print-files bucket through a signed URL; returns its public URL. */
export async function uploadFile(file: Blob, kind: "asset" | "print" | "preview", onProgress?: (pct: number) => void): Promise<string> {
  const contentType = file.type || "application/octet-stream";
  const { uploadUrl, publicUrl } = await printApi<{ uploadUrl: string; publicUrl: string }>("upload", { kind, contentType, size: file.size });
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("content-type", contentType);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new PrintApiError(`Upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new PrintApiError("Upload failed. Check your connection and try again."));
    xhr.send(file);
  });
  return publicUrl;
}
