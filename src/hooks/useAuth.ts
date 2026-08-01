"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { fetchCurrentUser, signOut } from "@/services/auth";
import type { AuthUser } from "@/services/auth";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: string;
  initialized: boolean;
  lastUpdated: Date | null;
}

let authState: AuthState = {
  user: null,
  loading: true,
  error: "",
  initialized: false,
  lastUpdated: null,
};

const listeners = new Set<() => void>();
let sseInitialized = false;
let eventSource: EventSource | null = null;

function notify() {
  listeners.forEach((listener) => listener());
}

async function reloadUser(): Promise<void> {
  try {
    const currentUser = await fetchCurrentUser();
    console.debug("useAuth reloadUser fetched user", currentUser);
    if (!currentUser) {
      authState = {
        ...authState,
        user: null,
        loading: false,
        initialized: true,
        error: "",
      };
      notify();
      return;
    }

    authState = {
      ...authState,
      user: {
        ...currentUser,
        demoBalance: currentUser.demoBalance ?? 0,
        liveBalance: currentUser.liveBalance ?? 0,
      },
      loading: false,
      initialized: true,
      lastUpdated: new Date(),
      error: "",
    };
  } catch (err) {
    authState = {
      ...authState,
      user: null,
      loading: false,
      initialized: true,
      error: err instanceof Error ? err.message : "Unable to load user.",
    };
  } finally {
    notify();
  }
}

function initSSE() {
  if (typeof window === "undefined" || sseInitialized) return;

  sseInitialized = true;
  try {
    eventSource = new EventSource("/api/stream");
    eventSource.addEventListener("open", () => {
      console.debug("useAuth SSE connected");
    });
    const onUpdate = (e: MessageEvent) => {
      console.debug("useAuth SSE event received", e.data);
      try {
        const payload = JSON.parse(e.data || "{}");
        if (payload && payload.userId && authState.user) {
          if (String(authState.user.id) === String(payload.userId)) {
            authState.user = {
              ...authState.user,
              demoBalance: payload.demoBalance ?? authState.user.demoBalance,
              liveBalance: payload.liveBalance ?? authState.user.liveBalance,
            };
            authState.lastUpdated = new Date();
            authState.loading = false;
            authState.error = "";
            notify();
            return;
          }
        }
      } catch (err) {
        console.debug("useAuth SSE parse error", err);
      }
      reloadUser().catch(() => {
        /* ignore */
      });
    };
    eventSource.addEventListener("user-update", onUpdate as EventListener);
    eventSource.addEventListener("message", onUpdate as EventListener);
  } catch {
    // ignore EventSource errors
  }
}

const serverSnapshot: AuthState = {
  user: null,
  loading: true,
  error: "",
  initialized: false,
  lastUpdated: null,
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return authState;
}

function getServerSnapshot() {
  return serverSnapshot;
}

export function useAuth() {
  const router = useRouter();
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!state.initialized) {
      reloadUser().then(() => {
        if (!authState.user) {
          router.push("/auth/login");
        }
      });
      return;
    }

    if (!state.loading && state.user === null) {
      router.push("/auth/login");
    }
  }, [router, state.initialized, state.loading, state.user]);

  useEffect(() => {
    initSSE();
  }, []);

  const logout = () => {
    signOut();
    router.push("/auth/login");
  };

  return {
    user: state.user,
    loading: state.loading,
    error: state.error,
    logout,
    reloadUser,
    lastUpdated: state.lastUpdated,
  };
}
