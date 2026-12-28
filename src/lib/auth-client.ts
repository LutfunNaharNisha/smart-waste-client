import { createAuthClient } from "better-auth/react";

const SERVER_API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const MODE = process.env.NEXT_PUBLIC_API_MODE || "proxy";

/**
 * Browser auth client.
 * Default ("proxy" mode): same-origin, so requests go to /api/auth/* on THIS
 * domain and Next.js rewrites them to the backend. Cookies are first-party,
 * which is the single most important fix for "login works locally, fails live".
 * "direct" mode: talks to the backend origin cross-origin (needs HTTPS +
 * SameSite=None cookies, which the backend sets in production).
 */
const baseURL =
  typeof window !== "undefined"
    ? MODE === "direct"
      ? SERVER_API_URL
      : window.location.origin
    : SERVER_API_URL;

export const authClient = createAuthClient({ baseURL });
export const { signIn, signUp, signOut, useSession } = authClient;

export type SessionUser = {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  role?: string;
  phone?: string | null;
  status?: string;
};

export function sessionUser(data: unknown): SessionUser | null {
  const u = (data as { user?: Record<string, unknown> } | null)?.user;
  if (!u) return null;
  return {
    id: String(u.id || ""),
    email: String(u.email || ""),
    name: (u.name as string) || null,
    image: (u.image as string) || null,
    role: String(u.role || "CUSTOMER"),
    phone: (u.phone as string) || null,
    status: String(u.status || "ACTIVE"),
  };
}
