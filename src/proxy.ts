import { NextResponse, type NextRequest } from "next/server";

/**
 * Runtime same-origin proxy to the backend (production-safe auth cookies).
 * - /api/auth/*     -> <NEXT_PUBLIC_API_URL>/api/auth/*
 * - /backend-api/*  -> <NEXT_PUBLIC_API_URL>/api/*
 *
 * This runs at request time (unlike next.config rewrites, which are baked at
 * build time), so changing NEXT_PUBLIC_API_URL only needs a redeploy of the
 * function — and it works even if the env var was set after the last build.
 * The matching rewrites in next.config.ts remain as a fallback.
 * (Next.js 16: this file was `middleware.ts`; the convention is now `proxy`.)
 */
export function proxy(req: NextRequest) {
  const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  const { pathname } = req.nextUrl;
  let target: string | null = null;
  if (pathname.startsWith("/api/auth/") || pathname === "/api/auth") {
    target = `${api}${pathname}${req.nextUrl.search}`;
  } else if (pathname.startsWith("/backend-api/") || pathname === "/backend-api") {
    target = `${api}/api${pathname.slice("/backend-api".length)}${req.nextUrl.search}`;
  }
  if (!target) return NextResponse.next();
  return NextResponse.rewrite(target);
}

export const config = {
  matcher: ["/api/auth/:path*", "/backend-api/:path*"],
};
