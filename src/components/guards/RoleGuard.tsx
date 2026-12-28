"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { sessionUser, signOut, useSession } from "@/lib/auth-client";
import { clearBridgeToken } from "@/lib/api";
import { dashboardPathForRole, type Role } from "@/lib/types";
import { AccessDenied } from "@/components/common/shared";
import { Skeleton } from "@/components/ui/card";

/**
 * Client-side route protection: unauthenticated -> /login (with return path),
 * wrong role -> access-denied screen with a shortcut to the correct dashboard.
 * The backend independently enforces the same rules on every API call.
 */
export function RoleGuard({ allow, children }: { allow: Role[]; children: React.ReactNode }) {
  const { data, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const user = sessionUser(data);
  const role = (user?.role || "CUSTOMER") as Role;

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (user.status === "INACTIVE") {
      void (async () => {
        await signOut();
        clearBridgeToken();
        router.replace("/login?error=account-inactive");
      })();
    }
  }, [isPending, user, pathname, router]);

  if (isPending || !user) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-10 sm:px-6" aria-label="Loading your dashboard">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (!allow.includes(role)) return <AccessDenied correctPath={dashboardPathForRole(role)} />;
  return <>{children}</>;
}
