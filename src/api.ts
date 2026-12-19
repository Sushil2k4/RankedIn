import { useState, useEffect } from "react";
export async function request<T>(url: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(45000);
  let r: Response;
  try {
    r = await fetch("/api/" + url, {
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      method: body ? "POST" : "GET",
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      timeout.aborted
        ? "The server took too long. Try again."
        : "Cannot reach the server. Check your connection.",
    );
  }
  const payload = await r.json().catch(() => null);
  if (!r.ok || payload === null)
    throw new Error(payload?.error || "The server couldn’t complete this request. Try again.");
  return payload;
}
export function useRemote<T>(path: string, version = 0) {
  const [retry, setRetry] = useState(0);
  const key = JSON.stringify([path, version, retry]);
  const [state, set] = useState<{ key: string; data?: T; error?: string }>({ key: "" });
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const { signal } = controller;
    request<T>(path, undefined, signal)
      .then((data) => {
        if (!signal.aborted) set({ key, data });
      })
      .catch((e) => {
        if (!signal.aborted) set({ key, error: e.message });
      });
    return () => controller.abort();
  }, [key, path]);
  return {
    ...(key === state.key ? state : {}),
    loading: !!path && key !== state.key,
    retry: () => setRetry((v) => v + 1),
  };
}
export const param = (name: string) => new URLSearchParams(location.hash.split("?")[1]).get(name) || "";
export const params = (values: Record<string, string>) => new URLSearchParams(values).toString();
export const terms = (value: string) =>
  Array.from(
    new Set(
      value
        .split(/[,;\n]/)
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  );
