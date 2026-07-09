import { onlineManager } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus, Platform } from "react-native";

const PING_URL = "https://api.splitix.app/api/healthz";
const PING_TIMEOUT_MS = 5000;
const FOREGROUND_INTERVAL_MS = 10_000;

async function checkConnectivity(): Promise<boolean> {
  if (Platform.OS === "web") return navigator.onLine;
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);
    const res = await fetch(PING_URL, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(id);
    return res.ok;
  } catch {
    return false;
  }
}

export function useIsOnline(): boolean {
  const [online, setOnline] = useState(true);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const appStateRef = useRef<AppStateStatus>("active");

  useEffect(() => {
    let mounted = true;

    async function probe() {
      const result = await checkConnectivity();
      if (mounted) {
        setOnline(result);
        // Keep TanStack Query's onlineManager in sync so that:
        //  - Queries are paused (not retried) while offline
        //  - All paused queries automatically refetch the moment connectivity
        //    is restored, without the user needing to pull-to-refresh
        onlineManager.setOnline(result);
      }
    }

    void probe();

    timerRef.current = setInterval(() => {
      if (appStateRef.current === "active") void probe();
    }, FOREGROUND_INTERVAL_MS);

    const sub = AppState.addEventListener("change", (next) => {
      appStateRef.current = next;
      if (next === "active") void probe();
    });

    return () => {
      mounted = false;
      if (timerRef.current) clearInterval(timerRef.current);
      sub.remove();
      // Restore the default online assumption on unmount so TanStack Query
      // doesn't stay permanently paused if this hook is torn down.
      onlineManager.setOnline(true);
    };
  }, []);

  return online;
}
