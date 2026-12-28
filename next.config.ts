import type { NextConfig } from "next";

// Same-origin proxies (production-safe auth):
//  • /api/auth/*     -> <backend>/api/auth/*     (Better Auth cookies become first-party on this domain)
//  • /backend-api/*  -> <backend>/api/*          (cookie session + Bearer bridge both work from the browser)
// Set NEXT_PUBLIC_API_URL to the deployed backend origin on Vercel (no trailing slash).
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "i.ibb.co" },
      { protocol: "https", hostname: "imgbb.com" },
    ],
  },
  async rewrites() {
    return [
      { source: "/api/auth/:path*", destination: `${API_URL}/api/auth/:path*` },
      { source: "/backend-api/:path*", destination: `${API_URL}/api/:path*` },
    ];
  },
};

export default nextConfig;
