# EcoCycle — Smart Waste Collection & Recycling (frontend)

Next.js 16 (App Router, `src/`), TypeScript, Tailwind CSS, shadcn-style UI components,
Framer Motion, Recharts, React Hook Form + Zod, Better Auth client.

## Local development

The backend must be running first (see `../smart-waste-server/README.md`).

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000 (default)
npm install
npm run dev                  # http://localhost:3000
```

## How auth reaches the backend in production (important)

Browsers call **same-origin** paths, and the frontend proxies them to the backend:

- `/api/auth/*` → `<NEXT_PUBLIC_API_URL>/api/auth/*` (Better Auth cookies are first-party — this is what prevents the classic “login works locally, fails live” problem)
- `/backend-api/*` → `<NEXT_PUBLIC_API_URL>/api/*` (API calls, cookie session + Bearer JWT bridge)

Implemented in `src/proxy.ts` (Next.js 16 proxy convention, runtime) with matching rewrites in `next.config.ts` as fallback.
Note: config rewrites are baked at **build** time, so `NEXT_PUBLIC_API_URL` must be set
before the Vercel build (the proxy reads it at runtime as a safety net).

## Deploy on Vercel (separate project, root = this folder)

Environment variables:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Deployed backend origin, no trailing slash, e.g. `https://smart-waste-server.vercel.app` |
| `NEXT_PUBLIC_API_MODE` | `proxy` (default/recommended) or `direct` |

Deploy order: backend first → set this project's `NEXT_PUBLIC_API_URL` → deploy frontend →
put the frontend URL into the backend's `CLIENT_URL`/`BETTER_AUTH_URL` and redeploy the backend.

## Routes

- Public: `/`, `/about`, `/services`, `/waste-categories`, `/login`, `/register`, `/privacy`, `/terms`
- Customer: `/dashboard`, `/dashboard/request-pickup`, `/dashboard/requests/[id]`, `/dashboard/payments`, `/dashboard/profile`
- Operator: `/operator/dashboard`, `/operator/requests/[id]`, `/operator/recycling`
- Admin: `/admin/dashboard`, `/admin/categories`, `/admin/operators`, `/admin/areas`, `/admin/recycling-centers`, `/admin/requests/[id]`, `/admin/payments`

Redirects after login are role-based (customer → `/dashboard`, operator → `/operator/dashboard`,
admin → `/admin/dashboard`). The floating “Ask Eco” assistant is available on every page.
