/**
 * Global API Configuration & Transparent Cross-Origin Routing
 *
 * Supports:
 * 1. Unified local/AI Studio dev server (relative /api requests)
 * 2. Split hosting: Frontend on Vercel + Backend on Render or Railway
 * 3. Runtime configuration via localStorage for instant 1-click connection
 *
 * Environment variables supported in Vercel:
 *   VITE_API_URL, VITE_BACKEND_URL, BACKEND_URL, API_URL, RENDER_EXTERNAL_URL
 */

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("teachers_pride_backend_url");
      if (stored && stored.trim()) {
        const cleaned = stored.trim().replace(/\/+$/, "");
        if (cleaned.includes("teachers-pride.onrender.com")) {
          localStorage.removeItem("teachers_pride_backend_url");
        } else {
          return cleaned;
        }
      }
    } catch {}
  }

  const metaEnv = typeof import.meta !== "undefined" ? (import.meta as any).env : undefined;
  const raw =
    (metaEnv && (
      metaEnv.VITE_API_URL ||
      metaEnv.VITE_BACKEND_URL ||
      metaEnv.BACKEND_URL ||
      metaEnv.API_URL ||
      metaEnv.RENDER_EXTERNAL_URL
    )) || "";

  return String(raw).trim().replace(/\/+$/, "");
}

export let API_BASE_URL: string = getApiBaseUrl();

/**
 * Persists the backend API URL into localStorage so Vercel can talk to Render immediately
 */
export function setBackendUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, "");
  if (typeof window !== "undefined") {
    try {
      if (clean) {
        localStorage.setItem("teachers_pride_backend_url", clean);
      } else {
        localStorage.removeItem("teachers_pride_backend_url");
      }
    } catch {}
  }
  API_BASE_URL = getApiBaseUrl();
}

/**
 * Tests connection to a backend URL by calling /api/health with a timeout
 */
export async function testBackendConnection(url?: string): Promise<{
  ok: boolean;
  statusText: string;
  hasApiKey?: boolean;
}> {
  const target = (url || getApiBaseUrl()).trim().replace(/\/+$/, "");
  if (!target) {
    return { ok: false, statusText: "No backend URL configured." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(`${target}/api/health`, {
      method: "GET",
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { ok: false, statusText: `HTTP ${res.status}: ${res.statusText}` };
    }

    const data = await res.json().catch(() => ({}));
    return {
      ok: true,
      statusText: "Connected successfully",
      hasApiKey: Boolean(data?.hasApiKey),
    };
  } catch (err: any) {
    clearTimeout(timer);
    if (err.name === "AbortError") {
      return { ok: false, statusText: "Connection timed out (backend may be spinning up or asleep)." };
    }
    return { ok: false, statusText: err.message || "Failed to connect to backend server." };
  }
}

/**
 * Resolves a full API endpoint URL
 * e.g. apiUrl("/api/extract-scores") -> "https://your-backend.onrender.com/api/extract-scores"
 */
export function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  if (!path) return base || "/";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (!base) return cleanPath;
  return `${base}${cleanPath}`;
}

export const TEACHERS_HELPER_BACKEND_URL = "https://teachers-helper-mu.vercel.app";

export interface ServerConnectionState {
  /** True while waiting for the backend to respond for the first time */
  isConnecting: boolean;
  /** True once a backend request has returned a valid response */
  isReady: boolean;
  /** True if the first connection has taken longer than 4 seconds */
  isWakingUp: boolean;
  /** Optional error message if retries exhaust without a response */
  error: string | null;
}

type ConnectionListener = (state: ServerConnectionState) => void;

const connectionListeners = new Set<ConnectionListener>();
let connectionState: ServerConnectionState = {
  isConnecting: true,
  isReady: false,
  isWakingUp: false,
  error: null,
};
let wakeTimerId: ReturnType<typeof setTimeout> | null = null;
let wakePromise: Promise<boolean> | null = null;

function emitConnectionState(): void {
  const snapshot = { ...connectionState };
  connectionListeners.forEach((listener) => {
    try {
      listener(snapshot);
    } catch {}
  });
}

function clearWakeTimer(): void {
  if (wakeTimerId !== null) {
    clearTimeout(wakeTimerId);
    wakeTimerId = null;
  }
}

function ensureWakeTimer(): void {
  if (wakeTimerId !== null || connectionState.isReady) return;
  wakeTimerId = setTimeout(() => {
    wakeTimerId = null;
    if (!connectionState.isReady && connectionState.isConnecting) {
      connectionState = { ...connectionState, isWakingUp: true };
      emitConnectionState();
    }
  }, 4000);
}

export function getServerConnectionState(): ServerConnectionState {
  return { ...connectionState };
}

export function subscribeServerConnection(listener: ConnectionListener): () => void {
  connectionListeners.add(listener);
  listener(getServerConnectionState());
  return () => {
    connectionListeners.delete(listener);
  };
}

export function markServerReady(): void {
  clearWakeTimer();
  if (connectionState.isReady && !connectionState.isConnecting) return;
  connectionState = {
    isConnecting: false,
    isReady: true,
    isWakingUp: false,
    error: null,
  };
  emitConnectionState();
}

export function dismissServerOverlay(): void {
  clearWakeTimer();
  connectionState = {
    ...connectionState,
    isConnecting: false,
    error: null,
  };
  emitConnectionState();
}

export function reportServerRequestStart(): void {
  if (connectionState.isReady) return;
  connectionState = {
    ...connectionState,
    isConnecting: true,
    error: null,
  };
  ensureWakeTimer();
  emitConnectionState();
}

function isServerHealthResponseReady(res: Response): boolean {
  // Never treat hosting wake-up/gateway errors (502/503/504) as ready
  if (res.status === 502 || res.status === 503 || res.status === 504) {
    return false;
  }
  return true;
}

function isTargetBackendUrl(urlLike: RequestInfo | URL): boolean {
  const urlStr =
    typeof urlLike === "string"
      ? urlLike
      : urlLike instanceof URL
      ? urlLike.href
      : urlLike.url;
  if (!urlStr) return false;

  if (urlStr.includes("teachers-helper-mu.vercel.app")) return true;

  const configuredBase = getApiBaseUrl();
  if (configuredBase && urlStr.startsWith(configuredBase)) return true;

  return urlStr.startsWith("/api/") || urlStr === "/api";
}

/**
 * Checks and wakes the backend server on app init.
 * Keeps checking until the server responds (retrying cold starts/502-504 wake-up pages)
 * or until maxWaitMs is reached.
 */
export function wakeUpBackendServer(options?: {
  forceRetry?: boolean;
  maxWaitMs?: number;
}): Promise<boolean> {
  if (wakePromise && !options?.forceRetry) return wakePromise;
  if (connectionState.isReady && !options?.forceRetry) return Promise.resolve(true);

  const maxWaitMs = options?.maxWaitMs ?? 45000;
  const startedAt = Date.now();

  connectionState = {
    isConnecting: true,
    isReady: false,
    isWakingUp: false,
    error: null,
  };
  ensureWakeTimer();
  emitConnectionState();

  const primaryBase = getApiBaseUrl() || TEACHERS_HELPER_BACKEND_URL;
  const candidates = Array.from(
    new Set([primaryBase.replace(/\/+$/, ""), ""])
  );

  const attempt = async (): Promise<boolean> => {
    while (Date.now() - startedAt < maxWaitMs) {
      if (connectionState.isReady) return true;

      for (const base of candidates) {
        const endpoint = base ? `${base}/api/health` : "/api/health";
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        try {
          const res = await fetch(endpoint, {
            method: "GET",
            signal: controller.signal,
            headers: { Accept: "application/json" },
            cache: "no-store",
          });
          clearTimeout(timeout);

          if (res.ok) {
            const contentType = res.headers.get("content-type") || "";
            // Ensure we got JSON from our API rather than an HTML hosting wake-up page
            if (contentType.includes("application/json")) {
              markServerReady();
              return true;
            }
          }
        } catch {
          clearTimeout(timeout);
        }
      }

      if (Date.now() - startedAt >= 4000 && !connectionState.isWakingUp) {
        connectionState = { ...connectionState, isWakingUp: true };
        emitConnectionState();
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    if (!connectionState.isReady) {
      connectionState = {
        ...connectionState,
        isConnecting: true,
        isWakingUp: true,
        error: "The server is taking longer than usual to respond. Please check your connection and try again.",
      };
      emitConnectionState();
    }
    return false;
  };

  wakePromise = attempt().finally(() => {
    wakePromise = null;
  });

  return wakePromise;
}

/**
 * Transparent fetch interceptor:
 * Automatically routes relative `/api/*` and `/uploads/*` requests to the configured backend URL
 * when frontend is hosted separately on Vercel, and notifies the connection overlay on first API call.
 *
 * Implemented with safe, multi-level try-catch so it never throws if window.fetch has only a getter.
 */
let isInitialized = false;

export function initApiProxy(): void {
  if (isInitialized || typeof window === "undefined") return;
  isInitialized = true;

  try {
    const originalFetch = window.fetch.bind(window);

    const patchedFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const currentBaseUrl = getApiBaseUrl();
      let resolvedUrl = input;

      if (currentBaseUrl) {
        if (typeof input === "string") {
          if (input.startsWith("/api/") || input === "/api" || input.startsWith("/uploads/")) {
            resolvedUrl = `${currentBaseUrl}${input}`;
          }
        } else if (input instanceof URL) {
          if (input.pathname.startsWith("/api/") || input.pathname.startsWith("/uploads/")) {
            resolvedUrl = new URL(`${currentBaseUrl}${input.pathname}${input.search}`);
          }
        }
      }

      const trackConnection = !connectionState.isReady && isTargetBackendUrl(resolvedUrl);
      if (trackConnection) {
        reportServerRequestStart();
      }

      const response = await originalFetch(resolvedUrl, init);

      if (trackConnection && isServerHealthResponseReady(response)) {
        const contentType = response.headers.get("content-type") || "";
        // Avoid dismissing if an intermediary returned a generic HTML wake-up page with 200
        if (!contentType.includes("text/html") || response.status === 204) {
          markServerReady();
        }
      }

      return response;
    };

    let patched = false;

    // 1. Try direct assignment
    try {
      (window as any).fetch = patchedFetch;
      patched = true;
    } catch {}

    // 2. If direct assignment is blocked (e.g. read-only getter on window), try Object.defineProperty on window
    if (!patched) {
      try {
        Object.defineProperty(window, "fetch", {
          value: patchedFetch,
          writable: true,
          configurable: true,
        });
        patched = true;
      } catch {}
    }

    // 3. If window is sealed/frozen, try on Window.prototype
    if (!patched && typeof Window !== "undefined" && Window.prototype) {
      try {
        Object.defineProperty(Window.prototype, "fetch", {
          value: patchedFetch,
          writable: true,
          configurable: true,
        });
        patched = true;
      } catch {}
    }
  } catch (err) {
    // Graceful fallback - never throw unhandled exception to client
    console.debug("[apiConfig] Fetch proxy notice:", err);
  }

  const active = getApiBaseUrl();
  if (active) {
    console.info(`[Teachers Pride] Connected to backend API at: ${active}`);
  }
}

// Auto-run safely in browser
if (typeof window !== "undefined") {
  try {
    initApiProxy();
  } catch {}
}
