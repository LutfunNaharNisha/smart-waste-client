"use client";
import { useCallback, useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BadgeDollarSign, CalendarClock, CheckCircle2, ClipboardList, Hourglass, Recycle, Scale, Users, UserCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatMoney } from "@/lib/utils";
import { Card, Skeleton } from "@/components/ui/card";
import { ErrorState, PageTitle, StatCard } from "@/components/common/shared";
import { StatusBadge } from "@/components/ui/badge";

interface AdminStats {
  totalCustomers: number; totalOperators: number; totalRequests: number; pendingRequests: number;
  scheduledPickups: number; completedRequests: number; totalWasteCollected: number; totalRecycledWaste: number;
  totalNonRecycledWaste: number; totalRevenue: number;
  statusCounts: Record<string, number>;
  monthlyRequests: { _id: string; count: number }[];
  monthlyRevenue: { _id: string; total: number }[];
  categoryDistribution: { _id: string; actualWeight: number; recyclable: number; nonRecyclable: number }[];
  recycledVsNonRecycled: { name: string; value: number }[];
  statusDistribution: { name: string; value: number }[];
  areaStats: { _id: string; count: number }[];
  centerStats: { _id: string; recyclable: number; count: number }[];
}
const PIE_COLORS = ["#0b3d2e", "#16a34a", "#a3e635", "#0ea5e9", "#f59e0b", "#8b5cf6", "#64748b", "#ef4444"];

export default function AdminOverviewPage() {
  const [s, setS] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    try { setS((await apiFetch<AdminStats>("/dashboard/admin")).data!); }
    catch (e) { setError((e as Error).message); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  if (error && !s) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!s) return <div className="space-y-4"><Skeleton className="h-9 w-64" /><div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 9 }).map((_, i) => <Skeleton key={i} className="h-28" />)}</div><Skeleton className="h-72 w-full" /></div>;

  const monthlyReq = (s.monthlyRequests || []).map((m) => ({ month: m._id, requests: m.count }));
  const monthlyRev = (s.monthlyRevenue || []).map((m) => ({ month: m._id, revenue: Math.round(m.total * 100) / 100 }));
  const cats = (s.categoryDistribution || []).map((c) => ({ name: c._id, weight: Math.round(c.actualWeight * 10) / 10 }));

  return (
    <div>
      <PageTitle title="Admin overview" subtitle="Platform performance from live MongoDB aggregation — no sample numbers." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total customers" value={s.totalCustomers} icon={<Users className="size-5" />} />
        <StatCard label="Total operators" value={s.totalOperators} icon={<UserCheck className="size-5" />} />
        <StatCard label="Total requests" value={s.totalRequests} icon={<ClipboardList className="size-5" />} />
        <StatCard label="Pending requests" value={s.pendingRequests} icon={<Hourglass className="size-5" />} />
        <StatCard label="Scheduled pickups" value={s.scheduledPickups} icon={<CalendarClock className="size-5" />} />
        <StatCard label="Completed requests" value={s.completedRequests} icon={<CheckCircle2 className="size-5" />} />
        <StatCard label="Total waste collected" value={`${s.totalWasteCollected} kg`} icon={<Scale className="size-5" />} />
        <StatCard label="Total recycled waste" value={`${s.totalRecycledWaste} kg`} sub={`${s.totalNonRecycledWaste} kg non-recycled`} icon={<Recycle className="size-5" />} />
        <StatCard label="Total revenue" value={formatMoney(s.totalRevenue)} sub="Verified payments only" icon={<BadgeDollarSign className="size-5" />} />
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Monthly collection requests</h2>
          {monthlyReq.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No requests yet.</p> : (
            <div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={monthlyReq}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.14} /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "currentColor" }} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "currentColor" }} /><Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} /><Line type="monotone" dataKey="requests" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 3 }} name="Requests" /></LineChart></ResponsiveContainer></div>
          )}
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Monthly revenue (verified)</h2>
          {monthlyRev.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No verified payments yet.</p> : (
            <div className="mt-4 h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthlyRev}><CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.14} /><XAxis dataKey="month" tick={{ fontSize: 11, fill: "currentColor" }} /><YAxis tick={{ fontSize: 11, fill: "currentColor" }} /><Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} formatter={(v) => formatMoney(Number(v ?? 0))} /><Bar dataKey="revenue" fill="#16a34a" radius={[6, 6, 0, 0]} name="Revenue" /></BarChart></ResponsiveContainer></div>
          )}
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Waste category distribution (collected kg)</h2>
          {cats.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No collected weight yet.</p> : (
            <div className="mt-2 h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} formatter={(v) => `${Number(v ?? 0)} kg`} /><Pie data={cats} dataKey="weight" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={2}>{cats.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}</Pie><Legend wrapperStyle={{ color: "hsl(var(--card-foreground))" }} /></PieChart></ResponsiveContainer></div>
          )}
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-forest-950">Recycled vs non-recycled</h2>
          {(s.recycledVsNonRecycled || []).every((x) => x.value === 0) ? <p className="mt-3 text-sm text-muted-foreground">Recycling records will appear after operators process paid requests.</p> : (
            <div className="mt-2 h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, color: "hsl(var(--card-foreground))" }} formatter={(v) => `${Number(v ?? 0)} kg`} /><Pie data={s.recycledVsNonRecycled} dataKey="value" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={2}><Cell fill="#16a34a" /><Cell fill="#f59e0b" /></Pie><Legend wrapperStyle={{ color: "hsl(var(--card-foreground))" }} /></PieChart></ResponsiveContainer></div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-forest-950">Request status distribution</h2>
          <ul className="mt-4 space-y-2.5">
            {(s.statusDistribution || []).map((row) => (
              <li key={row.name} className="flex items-center justify-between gap-3"><StatusBadge value={row.name} /><strong className="font-display text-forest-950">{row.value}</strong></li>
            ))}
            {(s.statusDistribution || []).length === 0 ? <li className="text-sm text-muted-foreground">No requests yet.</li> : null}
          </ul>
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-forest-950">Area-wise collections</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {(s.areaStats || []).map((a) => <li key={a._id} className="flex justify-between gap-3"><span className="font-medium text-forest-950">{a._id}</span><strong className="font-display">{a.count}</strong></li>)}
            {(s.areaStats || []).length === 0 ? <li className="text-muted-foreground">No area data yet.</li> : null}
          </ul>
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-forest-950">Recycling centre performance</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {(s.centerStats || []).map((c) => <li key={c._id} className="flex justify-between gap-3"><span className="min-w-0 truncate font-medium text-forest-950">{c._id}</span><strong className="shrink-0 font-display">{Math.round(c.recyclable * 10) / 10} kg</strong></li>)}
            {(s.centerStats || []).length === 0 ? <li className="text-muted-foreground">No centre records yet.</li> : null}
          </ul>
        </Card>
      </div>
    </div>
  );
}
