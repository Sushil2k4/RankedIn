import { createContext, useContext, useState, useEffect, useCallback } from "react";

export const demo = location.pathname === "/demo";
type Token = (options?: { skipCache: boolean }) => Promise<string | null>;
export const Session = createContext<Token | null>(null);
export function useRequest() {
  const getToken = useContext(Session);
  return useCallback(
    async function request<T>(
      url: string,
      body?: unknown,
      signal?: AbortSignal,
      method = body ? "POST" : "GET",
    ): Promise<T> {
      if (demo && method !== "GET") throw new Error("This demo is read-only.");
      const timeout = AbortSignal.timeout(45000);
      async function send(refresh: boolean) {
        const token = demo ? null : await getToken?.({ skipCache: refresh });
        if (!demo && !token) throw new Error("Your session expired. Sign in again.");
        return fetch((demo ? "/api/demo/" : "/api/") + url, {
          signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
          // Protected previews require the Vercel session. Express still verifies an explicit bearer token.
          credentials: "same-origin",
          headers: {
            ...(body ? { "Content-Type": "application/json" } : {}),
            ...(token ? { Authorization: "Bearer " + token } : {}),
          },
          method,
          body: body ? JSON.stringify(body) : undefined,
        });
      }
      let r: Response;
      try {
        r = await send(false);
        if (!demo && r.status === 401) r = await send(true);
      } catch (e) {
        if (timeout.aborted) throw new Error("The server took too long. Try again.");
        if (e.message?.startsWith("Your session")) throw e;
        throw new Error("Cannot reach the server. Check your connection.");
      }
      const payload = await r.json().catch(() => null);
      if (!r.ok || payload === null)
        throw new Error(
          typeof payload?.error === "string"
            ? payload.error
            : "The server couldn’t complete this request. Try again.",
        );
      return payload;
    },
    [getToken],
  );
}
export function useRemote<T>(path: string, version = 0) {
  const request = useRequest();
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
  }, [key, path, request]);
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
