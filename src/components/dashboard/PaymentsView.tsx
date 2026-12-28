"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import type { Paginated, Payment } from "@/lib/types";
import { formatDateTime, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";
import { Dropdown } from "@/components/ui/select";

export function PaymentsView({ role }: { role: "CUSTOMER" | "ADMIN" | "OPERATOR" }) {
  const [data, setData] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Payment | null>(null);
  const limit = 10;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = (await apiFetch<Payment[]>(`/payments${qs({ page, limit, search, status })}`)) as unknown as Paginated<Payment>;
      setData(res.data || []);
      setTotal(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, status]);

  return (
    <div>
      <PageTitle title="Payment history" subtitle={role === "CUSTOMER" ? "Gateway-verified transactions for your collection requests." : "Verified payment transactions."} />

      <Card className="mb-5 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search request no. or transaction ID…" className="flex h-11 w-full rounded-xl border border-input bg-white pl-10 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring" aria-label="Search payments" />
          </div>
          <Dropdown
            ariaLabel="Filter by payment status"
            value={status || "__all"}
            onChange={(v) => setStatus(v === "__all" ? "" : v)}
            options={[{ value: "__all", label: "All statuses" }, ...["PENDING", "PAID", "FAILED", "CANCELLED"].map((s) => ({ value: s, label: s.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) }))]}
          />
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data.length === 0 ? (
        <EmptyState title="No payments yet" message={role === "CUSTOMER" ? "Payments appear here after your operator records collection and you pay the final fee." : "No payment records match these filters."} />
      ) : (
        <>
          <TableWrap>
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-border bg-forest-50/70">
                <tr>
                  <th className={thClass}>Request no.</th>
                  <th className={thClass}>Transaction ID</th>
                  <th className={thClass}>Amount</th>
                  <th className={thClass}>Method</th>
                  <th className={thClass}>Date</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.map((p) => (
                  <tr key={p._id} className="transition hover:bg-forest-50/60">
                    <td className={tdClass}>
                      <Link href={`${role === "ADMIN" ? "/admin/requests" : role === "OPERATOR" ? "/operator/requests" : "/dashboard/requests"}/${p.requestId}`} className="font-bold text-forest-800 underline-offset-2 hover:underline">{p.requestNumber || "—"}</Link>
                    </td>
                    <td className={tdClass}><span className="font-mono text-xs">{p.transactionId || p.stripeSessionId || "—"}</span></td>
                    <td className={tdClass}>{formatMoney(p.amount)}</td>
                    <td className={tdClass}>{p.method ? p.method.toUpperCase() : "—"}</td>
                    <td className={tdClass}>{formatDateTime(p.paidAt || p.createdAt)}</td>
                    <td className={tdClass}><StatusBadge value={p.status} /></td>
                    <td className={tdClass}><Button size="sm" variant="outline" onClick={() => setSelected(p)}>View details</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <p>{total} payment{total === 1 ? "" : "s"} · page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="size-4" /> Prev</Button>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="size-4" /></Button>
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {selected ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6">
            <div className="absolute inset-0 bg-forest-950/55" onClick={() => setSelected(null)} />
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ type: "spring", stiffness: 340, damping: 32 }} className="relative w-full max-w-lg rounded-t-3xl bg-white p-6 shadow-lift sm:rounded-3xl sm:p-7" role="dialog" aria-modal="true" aria-label="Payment details">
              <button onClick={() => setSelected(null)} className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-forest-50" aria-label="Close"><X className="size-5" /></button>
              <h2 className="font-display text-lg font-bold text-forest-950">Payment details</h2>
              <div className="mt-4 space-y-3 text-sm">
                {[
                  ["Request number", selected.requestNumber || "—"],
                  ["Amount", formatMoney(selected.amount)],
                  ["Status", selected.status],
                  ["Method", selected.method ? selected.method.toUpperCase() : "—"],
                  ["Transaction ID", selected.transactionId || selected.stripeSessionId || "—"],
                  ["Stripe session", selected.stripeSessionId || "—"],
                  ["Customer", `${selected.customerName || ""} ${selected.customerEmail ? `<${selected.customerEmail}>` : ""}`.trim() || "—"],
                  ["Paid / created", formatDateTime(selected.paidAt || selected.createdAt)],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-4 border-b border-border pb-2.5">
                    <span className="font-semibold text-muted-foreground">{k}</span>
                    <span className="break-all text-right font-medium text-forest-950">{k === "Status" ? <StatusBadge value={v} /> : v}</span>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="mt-5 w-full" onClick={() => setSelected(null)}>Close</Button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
