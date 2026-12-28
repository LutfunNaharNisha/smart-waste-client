"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from "lucide-react";
import { sessionUser, signOut, useSession } from "@/lib/auth-client";
import { clearBridgeToken } from "@/lib/api";
import { dashboardPathForRole } from "@/lib/types";
import { initials, cn } from "@/lib/utils";
import { Logo } from "@/components/common/Logo";
import { ThemeToggler } from "@/components/theme/ThemeToggler";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/waste-categories", label: "Categories" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isPending } = useSession();
  const user = sessionUser(data);
  const [mobile, setMobile] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMobile(false), [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setProfileOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const logout = async () => {
    setProfileOpen(false);
    await signOut().catch(() => undefined);
    clearBridgeToken();
    router.push("/");
    router.refresh();
  };

  const dash = dashboardPathForRole(user?.role);
  const profileHref = user?.role === "ADMIN" ? "/admin/profile" : user?.role === "OPERATOR" ? "/operator/profile" : "/dashboard/profile";

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] w-full max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-xl px-3.5 py-2 text-sm font-semibold transition", pathname === l.href ? "bg-forest-800 text-white" : "text-forest-900 hover:bg-forest-50")}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggler />
          {isPending ? (
            <div className="hidden h-10 w-40 animate-pulse rounded-xl bg-forest-100 sm:block" aria-hidden="true" />
          ) : user ? (
            <>
              <Button asChild size="sm" variant="outline" className="hidden md:inline-flex">
                <Link href={dash}><LayoutDashboard className="size-4" /> Dashboard</Link>
              </Button>
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-border bg-white py-1.5 pl-1.5 pr-2.5 shadow-sm transition hover:bg-forest-50"
                  aria-haspopup="menu" aria-expanded={profileOpen}
                >
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.image} alt="" className="size-8 rounded-full object-cover" />
                  ) : (
                    <span className="grid size-8 place-items-center rounded-full bg-forest-800 text-xs font-extrabold text-lime">{initials(user.name || user.email)}</span>
                  )}
                  <span className="hidden max-w-[110px] truncate text-sm font-semibold text-forest-950 sm:block">{user.name || user.email}</span>
                  <ChevronDown className={cn("size-4 text-muted-foreground transition", profileOpen && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {profileOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 3, scale: 0.97 }}
                      transition={{ type: "spring", stiffness: 420, damping: 28 }}
                      className="absolute right-0 top-[calc(100%+8px)] w-60 origin-top-right overflow-hidden rounded-2xl border border-border bg-white shadow-lift"
                      role="menu"
                    >
                      <div className="border-b border-border px-4 py-3">
                        <p className="truncate text-sm font-bold text-forest-950">{user.name || "EcoCycle user"}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-leaf">{(user.role || "CUSTOMER").toLowerCase()}</p>
                      </div>
                      <Link href={profileHref} onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-50" role="menuitem"><User className="size-4" /> Profile</Link>
                      <Link href={dash} onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-50" role="menuitem"><LayoutDashboard className="size-4" /> Dashboard</Link>
                      <button onClick={() => void logout()} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-red-50" role="menuitem"><LogOut className="size-4" /> Logout</button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" size="sm"><Link href="/login">Login</Link></Button>
              <Button asChild size="sm"><Link href="/register">Register</Link></Button>
            </div>
          )}
          <button className="rounded-xl border border-border bg-white p-2 text-forest-900 lg:hidden" onClick={() => setMobile((v) => !v)} aria-label="Toggle menu" aria-expanded={mobile}>
            {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobile ? (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden border-t border-border bg-paper lg:hidden" aria-label="Mobile">
            <div className="space-y-1 px-4 py-4">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} className={cn("block rounded-xl px-4 py-3 text-sm font-semibold", pathname === l.href ? "bg-forest-800 text-white" : "text-forest-900 hover:bg-forest-50")}>{l.label}</Link>
              ))}
              {!user ? (
                <div className="flex gap-2 pt-2">
                  <Button asChild variant="outline" className="flex-1"><Link href="/login">Login</Link></Button>
                  <Button asChild className="flex-1"><Link href="/register">Register</Link></Button>
                </div>
              ) : (
                <Button asChild className="mt-2 w-full"><Link href={dash}><LayoutDashboard className="size-4" /> Open my dashboard</Link></Button>
              )}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
