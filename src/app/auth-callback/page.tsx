"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authClient, sessionUser } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import Link from "next/link";

/** Landing page after Google OAuth: wait for the session cookie, then go to the role dashboard. */
export default function AuthCallbackPage() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const wait = async () => {
      for (let i = 0; i < 10 && !cancelled; i++) {
        try {
          const res = await authClient.getSession();
          const u = sessionUser(res.data);
          if (u) {
            router.replace(dashboardPathForRole(u.role));
            return;
          }
        } catch { /* retry */ }
        await new Promise((r) => setTimeout(r, 500));
      }
      if (!cancelled) setFailed(true);
    };
    void wait();
    return () => { cancelled = true; };
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-forest-950 px-4 text-center text-white">
      {failed ? (
        <>
          <p className="max-w-md text-sm text-white/75">We could not finish signing you in. This usually means the session cookie was blocked — please try again.</p>
          <Button asChild variant="accent"><Link href="/login">Back to login</Link></Button>
        </>
      ) : (
        <>
          <Loader2 className="size-8 animate-spin text-lime" />
          <p className="text-sm font-semibold text-white/80">Finishing sign-in…</p>
        </>
      )}
    </div>
  );
}
