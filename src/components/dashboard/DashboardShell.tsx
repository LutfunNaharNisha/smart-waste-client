"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell, CalendarPlus, ClipboardList, Filter, Home, LayoutDashboard, LogOut, MapPin, Menu, Recycle,
  Settings2, ShieldCheck, ShoppingBag, Tags, Users, Wallet, X,
} from "lucide-react";
import { sessionUser, signOut, useSession } from "@/lib/auth-client";
import { apiFetch, clearBridgeToken } from "@/lib/api";
import { dashboardPathForRole, type Role } from "@/lib/types";
import { initials, cn } from "@/lib/utils";
import { Logo } from "@/components/common/Logo";
import { ThemeToggler } from "@/components/theme/ThemeToggler";
import { Button } from "@/components/ui/button";

interface NavItem { href: string; label: string; icon: React.ReactNode }

function navFor(role: Role): NavItem[] {
  if (role === "ADMIN") return [
    { href: "/admin/dashboard", label: "Overview", icon: <LayoutDashboard className="size-[18px]" /> },
    { href: "/admin/requests", label: "Collection Requests", icon: <ClipboardList className="size-[18px]" /> },
    { href: "/admin/categories", label: "Waste Categories", icon: <Tags className="size-[18px]" /> },
    { href: "/admin/operators", label: "Operators", icon: <Users className="size-[18px]" /> },
    { href: "/admin/areas", label: "Service Areas", icon: <MapPin className="size-[18px]" /> },
    { href: "/admin/recycling-centers", label: "Recycling Centres", icon: <Recycle className="size-[18px]" /> },
    { href: "/admin/payments", label: "Payments", icon: <Wallet className="size-[18px]" /> },
    { href: "/admin/profile", label: "My Profile", icon: <Settings2 className="size-[18px]" /> },
  ];
  if (role === "OPERATOR") return [
    { href: "/operator/dashboard", label: "Overview", icon: <LayoutDashboard className="size-[18px]" /> },
    { href: "/operator/requests", label: "Assigned Requests", icon: <ClipboardList className="size-[18px]" /> },
    { href: "/operator/recycling", label: "Recycling", icon: <Recycle className="size-[18px]" /> },
    { href: "/operator/profile", label: "My Profile", icon: <Settings2 className="size-[18px]" /> },
  ];
  return [
    { href: "/dashboard", label: "Overview", icon: <LayoutDashboard className="size-[18px]" /> },
    { href: "/dashboard/request-pickup", label: "Request Pickup", icon: <CalendarPlus className="size-[18px]" /> },
    { href: "/dashboard/requests", label: "My Requests", icon: <ClipboardList className="size-[18px]" /> },
    { href: "/dashboard/payments", label: "Payment History", icon: <Wallet className="size-[18px]" /> },
    { href: "/dashboard/profile", label: "My Profile", icon: <Settings2 className="size-[18px]" /> },
  ];
}

export function profilePathForRole(role: string) {
  if (role === "ADMIN") return "/admin/profile";
  if (role === "OPERATOR") return "/operator/profile";
  return "/dashboard/profile";
}
export function notificationsPathForRole(role: string) {
  if (role === "ADMIN") return "/admin/notifications";
  if (role === "OPERATOR") return "/operator/notifications";
  return "/dashboard/notifications";
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { data } = useSession();
  const user = sessionUser(data);
  const role = (user?.role || "CUSTOMER") as Role;
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  const loadUnread = useCallback(async () => {
    try {
      const r = await apiFetch("/notifications?limit=1");
      setUnread(r.unread || 0);
    } catch { /* shell stays quiet */ }
  }, []);

  useEffect(() => { void loadUnread(); }, [loadUnread, pathname]);

  const logout = async () => {
    await signOut().catch(() => undefined);
    clearBridgeToken();
    router.push("/");
    router.refresh();
  };

  const items = navFor(role);
  const homeForRole = dashboardPathForRole(role);

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-5 pb-2 pt-5">
        <Logo href={homeForRole} />
        <button className="rounded-lg p-1.5 text-forest-800 hover:bg-forest-700 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
      </div>
      <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/10">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime font-display text-sm font-extrabold text-forest-950">{initials(user?.name || user?.email)}</span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-white">{user?.name || "EcoCycle user"}</span>
          <span className="block truncate text-[11px] text-white/60">{user?.email}</span>
          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-lime"><ShieldCheck className="size-3" />{role}</span>
        </span>
      </div>
      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Dashboard">
        {items.map((item) => {
          const active = pathname === item.href || (item.href.includes("/requests") && pathname.startsWith(item.href) && pathname !== item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                active ? "bg-lime text-forest-950 shadow-card" : "text-white/75 hover:bg-white/10 hover:text-white"
              )}
            >
              {item.icon}<span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 px-3 pb-4 pt-2">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-white/10 hover:text-white">
          <Home className="size-[18px]" /> Back to website
        </Link>
        <button onClick={() => void logout()} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/75 transition hover:bg-red-500/20 hover:text-red-100">
          <LogOut className="size-[18px]" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 bg-forest-900 lg:block">{sidebar}</aside>

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-forest-950/60 lg:hidden" onClick={() => setMobileOpen(false)} />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", stiffness: 320, damping: 32 }} className="fixed inset-y-0 left-0 z-[61] w-[272px] bg-forest-900 lg:hidden">
              {sidebar}
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-paper/90 px-4 py-3 backdrop-blur sm:px-6">
          <button className="rounded-xl border border-border bg-white p-2 text-forest-900 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open dashboard menu"><Menu className="size-5" /></button>
          <Logo href={homeForRole} />
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggler />
            <Link href={notificationsPathForRole(role)} className="relative rounded-xl border border-border bg-white p-2.5 text-forest-900 transition hover:bg-forest-50" aria-label="Notifications">
              <Bell className="size-5" />
              {unread > 0 ? <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white">{unread}</span> : null}
            </Link>
            <Button asChild size="sm" className="hidden sm:inline-flex"><Link href={profilePathForRole(role)}><ShoppingBag className="size-4" /> Profile</Link></Button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
