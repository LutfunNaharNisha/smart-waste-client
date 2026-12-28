"use client";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { AiChatbot } from "@/components/chat/AiChatbot";

const DASHBOARD_PREFIXES = ["/dashboard", "/operator", "/admin"];

export function ClientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const bare = pathname === "/login" || pathname === "/register" || pathname === "/auth-callback";
  return (
    <MotionConfig reducedMotion="user">
      {isDashboard ? (
        <>{children}</>
      ) : (
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          {!bare ? <Footer /> : null}
        </div>
      )}
      <AiChatbot />
    </MotionConfig>
  );
}
