import type { UserProfile } from "./types";

export const SERVER_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const MODE = process.env.NEXT_PUBLIC_API_MODE || "proxy";
// Browser: same-origin proxy by default (rewrites in next.config.ts) -> first-party auth cookies.
// Set NEXT_PUBLIC_API_MODE=direct to call the backend cross-origin instead.
const BROWSER_BASE = MODE === "direct" ? SERVER_API_URL : "";

let cachedToken: { token: string; expiresAt: number } | null = null;

function readStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("ecocycle_token");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token: string; expiresAt: number };
    if (parsed.expiresAt > Date.now() + 30_000) return parsed;
    sessionStorage.removeItem("ecocycle_token");
  } catch { /* ignore */ }
  return null;
}

export function clearBridgeToken() {
  cachedToken = null;
  if (typeof window !== "undefined") sessionStorage.removeItem("ecocycle_token");
}

async function fetchBridgeToken(): Promise<{ token: string; user: UserProfile } | null> {
  const stored = readStoredToken();
  const url = MODE === "direct" ? `${SERVER_API_URL}/api/session/token` : "/backend-api/session/token";
  try {
    const res = await fetch(url, { credentials: "include", cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: { token: string; expiresIn: number; user: UserProfile } };
    if (!json.data?.token) return null;
    const expiresAt = Date.now() + (json.data.expiresIn - 60) * 1000;
    cachedToken = { token: json.data.token, expiresAt };
    try { sessionStorage.setItem("ecocycle_token", JSON.stringify(cachedToken)); } catch { /* ignore */ }
    return { token: json.data.token, user: json.data.user };
  } catch {
    return stored ? { token: stored.token, user: null as unknown as UserProfile } : null;
  }
}

export async function getBridgeToken(force = false): Promise<string | null> {
  if (!force) {
    if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.token;
    const stored = readStoredToken();
    if (stored) { cachedToken = stored; return stored.token; }
  } else {
    clearBridgeToken();
  }
  const fresh = await fetchBridgeToken();
  return fresh?.token ?? null;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  unread?: number;
}

export async function apiFetch<T = unknown>(path: string, init: RequestInit = {}, auth = true): Promise<ApiResponse<T>> {
  const run = async (forceToken: boolean): Promise<Response> => {
    const headers = new Headers(init.headers);
    if (init.body && typeof init.body === "string" && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    if (auth) {
      const token = await getBridgeToken(forceToken);
      if (token) headers.set("Authorization", `Bearer ${token}`);
    }
    const base = typeof window === "undefined" ? `${SERVER_API_URL}/api` : MODE === "direct" ? `${SERVER_API_URL}/api` : "/backend-api";
    return fetch(`${base}${path.startsWith("/") ? path : `/${path}`}`, { ...init, headers, credentials: "include", cache: "no-store" });
  };
  let res = await run(false);
  if (res.status === 401 && auth) {
    clearBridgeToken();
    res = await run(true);
  }
  const json = (await res.json().catch(() => ({}))) as ApiResponse<T>;
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Request failed (${res.status}). Please try again.`);
  }
  return json;
}

/** Public (unauthenticated) fetch used by server components / public pages. */
export async function publicFetch<T = unknown>(path: string): Promise<T | null> {
  try {
    const base = typeof window === "undefined" ? `${SERVER_API_URL}/api` : MODE === "direct" ? `${SERVER_API_URL}/api` : "/backend-api";
    const res = await fetch(`${base}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<T>;
    return (json.data ?? null) as T | null;
  } catch {
    return null;
  }
}

export async function uploadImage(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) throw new Error("Please choose a PNG, JPEG, WEBP or GIF image.");
  if (file.size > 32 * 1024 * 1024) throw new Error("Image must be 32 MB or smaller.");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
  const res = await apiFetch<{ url: string }>("/uploads/imagebb", {
    method: "POST",
    body: JSON.stringify({ image: dataUrl, name: file.name.replace(/\.[^.]+$/, "") || "ecocycle-upload" }),
  });
  if (!res.data?.url) throw new Error("Upload returned no URL. Please try again or paste an image URL.");
  return res.data.url;
}

export const qs = (params: Record<string, string | number | undefined | null>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== "") sp.set(k, String(v)); });
  const s = sp.toString();
  return s ? `?${s}` : "";
};
