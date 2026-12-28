"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarClock, CheckCircle2, ClipboardList, Hourglass, Loader2, Lock, Plus, Recycle, Wallet } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CollectionRequest } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { EmptyState, ErrorState, PageTitle, StatCard, TableWrap, tdClass, thClass } from "@/components/common/shared";

interface CustomerStats {
  totalRequests: number; pendingRequests: number; scheduledPickups: number; completedCollections: number;
  totalWasteCollected: number; totalAmountPaid: number;
  statusCounts: Record<string, number>;
  recentRequests: CollectionRequest[];
}

export default function CustomerOverviewPage() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try {
      const res = await apiFetch<CustomerStats>("/dashboard/customer");
      setStats(res.data!);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (error && !stats) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!stats) return <div className="space-y-4"><Skeleton className="h-9 w-64" /><div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-64 w-full" /></div>;

  const statusRows = Object.entries(stats.statusCounts || {}).filter(([, v]) => v > 0);

  return (
    <div>
      <PageTitle
        title="Dashboard overview"
        subtitle="Your collections at a glance — calculated live from your own requests."
        action={<Button asChild><Link href="/dashboard/request-pickup"><Plus className="size-4" /> Request pickup</Link></Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total requests" value={stats.totalRequests} icon={<ClipboardList className="size-5" />} />
        <StatCard label="Pending requests" value={stats.pendingRequests} sub="Waiting for admin approval" icon={<Hourglass className="size-5" />} />
        <StatCard label="Scheduled pickups" value={stats.scheduledPickups} icon={<CalendarClock className="size-5" />} />
        <StatCard label="Completed collections" value={stats.completedCollections} icon={<CheckCircle2 className="size-5" />} />
        <StatCard label="Total waste collected" value={`${stats.totalWasteCollected} kg`} icon={<Recycle className="size-5" />} />
        <StatCard label="Total amount paid" value={formatMoney(stats.totalAmountPaid)} icon={<Wallet className="size-5" />} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-forest-950">Recent collection requests</h2>
          {stats.recentRequests.length === 0 ? (
            <EmptyState title="No requests yet" message="Book your first pickup — it takes about a minute and you can track every step afterwards." action={<Button asChild className="mt-2"><Link href="/dashboard/request-pickup">Request a pickup</Link></Button>} />
          ) : (
            <TableWrap>
              <table className="w-full min-w-[560px]">
                <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Request</th><th className={thClass}>Date</th><th className={thClass}>Fee</th><th className={thClass}>Status</th><th className={thClass}><span className="sr-only">View</span></th></tr></thead>
                <tbody className="divide-y divide-border">
                  {stats.recentRequests.map((r) => (
                    <tr key={r._id} className="hover:bg-forest-50/60">
                      <td className={tdClass}><Link href={`/dashboard/requests/${r._id}`} className="font-bold text-forest-800 hover:underline">{r.requestNumber}</Link><span className="block text-[11px] text-muted-foreground">{r.items.map((i) => i.categoryName).join(", ")}</span></td>
                      <td className={tdClass}>{formatDate(r.confirmedDate || r.preferredDate)}</td>
                      <td className={tdClass}>{formatMoney(r.finalFee ?? r.estimatedFee)}</td>
                      <td className={tdClass}><StatusBadge value={r.status} /></td>
                      <td className={tdClass}><Button asChild size="sm" variant="outline"><Link href={`/dashboard/requests/${r._id}`}>View</Link></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          )}
        </div>

        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Request status overview</h2>
          {statusRows.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No requests yet.</p> : (
            <ul className="mt-4 space-y-3">
              {statusRows.map(([status, count]) => (
                <li key={status} className="flex items-center justify-between gap-3">
                  <StatusBadge value={status} />
                  <span className="flex items-center gap-2">
                    <span className="hidden h-2 w-24 overflow-hidden rounded-full bg-forest-50 sm:block"><span className="block h-full rounded-full bg-leaf" style={{ width: `${Math.max(8, (count / Math.max(1, stats.totalRequests)) * 100)}%` }} /></span>
                    <strong className="font-display text-forest-950">{count}</strong>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 flex gap-2.5 rounded-2xl bg-forest-50 p-4 text-xs leading-relaxed text-forest-900">
            <Lock className="mt-0.5 size-4 shrink-0 text-leaf" />
            <p>Your statistics only include your own records. Payment is marked paid only after gateway verification.</p>
          </div>
          <p className="mt-4 hidden items-center gap-2 text-xs text-muted-foreground"><Loader2 className="size-3.5 animate-spin" /> Live from your account</p>
        </Card>
      </div>
    </div>
  );
}
