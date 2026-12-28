"use client";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Inbox, Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/card";

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function StatCard({ label, value, sub, icon }: { label: string; value: ReactNode; sub?: string; icon?: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-1.5 font-display text-[26px] font-extrabold leading-none text-forest-950">{value}</p>
          {sub ? <p className="mt-1.5 text-xs text-muted-foreground">{sub}</p> : null}
        </div>
        {icon ? <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-forest-50 text-forest-700">{icon}</div> : null}
      </div>
    </Card>
  );
}

export function LoadingGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
          <Skeleton className="h-44 rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className="flex flex-col items-center gap-3 p-8 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-red-50 text-red-600"><AlertTriangle className="size-6" /></span>
      <p className="max-w-md text-sm font-medium text-forest-950">{message}</p>
      {onRetry ? <Button size="sm" variant="outline" onClick={onRetry}>Try again</Button> : null}
    </Card>
  );
}

export function EmptyState({ title, message, action }: { title: string; message?: string; action?: ReactNode }) {
  return (
    <Card className="flex flex-col items-center gap-2 p-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-forest-50 text-forest-700"><Inbox className="size-6" /></span>
      <p className="font-display text-base font-bold text-forest-950">{title}</p>
      {message ? <p className="max-w-md text-sm text-muted-foreground">{message}</p> : null}
      {action}
    </Card>
  );
}

export function AccessDenied({ correctPath }: { correctPath: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-forest-800 text-lime"><Lock className="size-7" /></span>
      <h1 className="font-display text-2xl font-extrabold text-forest-950">Access denied</h1>
      <p className="text-sm text-muted-foreground">This page belongs to a different role. Your own dashboard is ready for you.</p>
      <Button asChild className="mt-2"><Link href={correctPath}>Go to my dashboard</Link></Button>
    </div>
  );
}

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[26px] font-extrabold tracking-tight text-forest-950 sm:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card">{children}</div>;
}

export const thClass = "px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap";
export const tdClass = "px-4 py-3.5 text-sm text-forest-950 whitespace-nowrap";
