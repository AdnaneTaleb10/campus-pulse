import { useCallback, useEffect, useState } from "react";

/** Fired after any successful change, so mounted views refetch. */
export const DATA_CHANGED = "campuspulse:data-changed";
/** Fired when the server no longer accepts the session. */
export const UNAUTHORIZED = "campuspulse:unauthorized";

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

export async function api<T = unknown>(
  path: string,
  { method = "GET", body }: { method?: string; body?: object } = {},
): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null);

  const data = await response?.json().catch(() => null);

  if (!response?.ok || data === null) {
    if (response?.status === 401) {
      window.dispatchEvent(new Event(UNAUTHORIZED));
    }

    throw new Error(data?.message || "Could not reach the server.");
  }

  if (method !== "GET") window.dispatchEvent(new Event(DATA_CHANGED));

  return data;
}

/** Fetches a resource. Pass null to skip the request. */
export function useApi<T>(path: string | null) {
  const [result, setResult] = useState<{
    path: string;
    data?: T;
    error: string;
  }>();
  const [version, setVersion] = useState(0);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    window.addEventListener(DATA_CHANGED, reload);
    return () => window.removeEventListener(DATA_CHANGED, reload);
  }, [reload]);

  useEffect(() => {
    if (path === null) return;

    let cancelled = false;

    api<T>(path)
      .then((data) => {
        if (!cancelled) setResult({ path, data, error: "" });
      })
      .catch((error) => {
        if (cancelled) return;

        // Keep what is already on screen if only a refresh failed.
        setResult((previous) => ({
          path,
          data: previous?.path === path ? previous.data : undefined,
          error: errorMessage(error),
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [path, version]);

  const current = result?.path === path ? result : undefined;

  return {
    data: current?.data,
    error: current?.error ?? "",
    loading: path !== null && !current,
    reload,
  };
}
