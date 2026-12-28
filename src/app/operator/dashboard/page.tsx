"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarClock, CheckCircle2, ClipboardList, Hourglass, PackageCheck, Recycle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { CollectionRequest } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { ErrorState, PageTitle, StatCard, TableWrap, tdClass, thClass } from "@/components/common/shared";

interface OperatorStats {
  totalAssigned: number; newAssigned: number; scheduledPickups: number; collectedRequests: number; completedRequests: number;
  totalCollectedWeight: number; totalRecycledWeight: number;
  statusCounts: Record<string, number>;
  monthlyRequests: { _id: string; count: number }[];
  categoryDistribution: { _id: string; actualWeight: number; recyclable: number; nonRecyclable: number }[];
  recentRequests: CollectionRequest[];
}
const PIE_COLORS = ["#0b3d2e", "#16a34a", "#a3e635", "#0ea5e9", "#f59e0b", "#8b5cf6", "#ef4444"];

export default function OperatorOverviewPage() {
  const [s, setS] = useState<OperatorStats | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { setS((await apiFetch<OperatorStats>("/dashboard/operator")).data!); }
    catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (error && !s) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!s) return <div className="space-y-4"><Skeleton className="h-9 w-64" /><div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72 w-full" /></div>;

  const monthly = (s.monthlyRequests || []).map((m) => ({ month: m._id, requests: m.count }));
  const categories = (s.categoryDistribution || []).map((c) => ({ name: c._id, weight: Math.round(c.actualWeight * 10) / 10, recyclable: Math.round(c.recyclable * 10) / 10, nonRecyclable: Math.round(c.nonRecyclable * 10) / 10 }));

  return (
    <div>
      <PageTitle title="Operator overview" subtitle="Your assigned collections, weights and recycling — only your own jobs." action={<Button asChild><Link href="/operator/requests">View assigned requests</Link></Button>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total assigned" value={s.totalAssigned} icon={<ClipboardList className="size-5" />} />
        <StatCard label="New assigned" value={s.newAssigned} sub="Approved, awaiting schedule" icon={<Hourglass className="size-5" />} />
        <StatCard label="Scheduled pickups" value={s.scheduledPickups} icon={<CalendarClock className="size-5" />} />
        <StatCard label="Collected" value={s.collectedRequests} icon={<PackageCheck className="size-5" />} />
        <StatCard label="Completed" value={s.completedRequests} icon={<CheckCircle2 className="size-5" />} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <StatCard label="Total collected waste weight" value={`${s.totalCollectedWeight} kg`} icon={<Recycle className="size-5" />} />
        <StatCard label="Total recyclable weight" value={`${s.totalRecycledWeight} kg`} icon={<CheckCircle2 className="size-5" />} />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Monthly assigned requests</h2>
          {monthly.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No data yet.</p> : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.14} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "currentColor" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "currentColor" }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} />
                  <Line type="monotone" dataKey="requests" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 3 }} name="Requests" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Collected weight by category</h2>
          {categories.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No collected weight recorded yet.</p> : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.14} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "currentColor" }} interval={0} angle={-18} textAnchor="end" height={52} />
                  <YAxis tick={{ fontSize: 11, fill: "currentColor" }} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} formatter={(v) => `${Number(v ?? 0)} kg`} />
                  <Legend wrapperStyle={{ color: "hsl(var(--card-foreground))" }} />
                  <Bar dataKey="recyclable" stackId="w" fill="#16a34a" name="Recyclable (kg)" />
                  <Bar dataKey="nonRecyclable" stackId="w" fill="#a3e635" name="Non-recyclable (kg)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Category distribution</h2>
          {categories.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No data yet.</p> : (
            <div className="mt-2 h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} formatter={(v) => `${Number(v ?? 0)} kg`} />
                  <Pie data={categories} dataKey="weight" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={2}>
                    {categories.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Legend wrapperStyle={{ color: "hsl(var(--card-foreground))" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
        <div>
          <h2 className="mb-3 font-display text-lg font-bold text-forest-950">Latest assigned requests</h2>
          {s.recentRequests.length === 0 ? (
            <Card className="p-6 text-sm text-muted-foreground">No requests assigned yet. When the admin assigns you a job, it appears here and in Assigned Requests.</Card>
          ) : (
            <TableWrap>
              <table className="w-full min-w-[560px]">
                <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Request</th><th className={thClass}>Customer</th><th className={thClass}>Pickup</th><th className={thClass}>Status</th><th className={thClass}><span className="sr-only">Open</span></th></tr></thead>
                <tbody className="divide-y divide-border">
                  {s.recentRequests.map((r) => (
                    <tr key={r._id} className="hover:bg-forest-50/60">
                      <td className={tdClass}><Link href={`/operator/requests/${r._id}`} className="font-bold text-forest-800 hover:underline">{r.requestNumber}</Link><span className="block text-[11px] text-muted-foreground">{r.items.map((i) => i.categoryName).join(", ")}</span></td>
                      <td className={tdClass}>{r.customerName || "—"}<span className="block text-[11px] text-muted-foreground">{r.pickupAddress}</span></td>
                      <td className={tdClass}>{formatDate(r.confirmedDate || r.preferredDate)}</td>
                      <td className={tdClass}><StatusBadge value={r.status} /></td>
                      <td className={tdClass}><Button asChild size="sm" variant="outline"><Link href={`/operator/requests/${r._id}`}>Open</Link></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          )}
          <p className="mt-2 text-xs text-muted-foreground">Fees shown on requests: final {formatMoney(s.recentRequests[0]?.finalFee ?? 0)} on the latest job (if collected).</p>
        </div>
      </div>
    </div>
  );
}
