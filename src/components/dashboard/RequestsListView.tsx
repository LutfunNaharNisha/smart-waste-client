"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import type { CollectionRequest, Paginated, RequestStatus } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";
import { Dropdown } from "@/components/ui/select";

const STATUSES: ("" | RequestStatus)[] = ["", "REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "REJECTED", "CANCELLED"];

export function RequestsListView({ role }: { role: "CUSTOMER" | "OPERATOR" | "ADMIN" }) {
  const [data, setData] = useState<CollectionRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const limit = 10;

  const basePath = role === "ADMIN" ? "/admin/requests" : role === "OPERATOR" ? "/operator/requests" : "/dashboard/requests";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<CollectionRequest[]>(`/requests${qs({ page, limit, search, status, paymentStatus })}`) as unknown as Paginated<CollectionRequest> & { success: boolean };
      // apiFetch generic returns ApiResponse with data; pagination fields ride along
      const paged = res as unknown as Paginated<CollectionRequest>;
      setData(paged.data || []);
      setTotal(paged.total || 0);
      setTotalPages(paged.totalPages || 1);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setPage(1); }, [search, status, paymentStatus]);

  return (
    <div>
      <PageTitle
        title={role === "CUSTOMER" ? "My collection requests" : role === "OPERATOR" ? "My assigned requests" : "Collection requests"}
        subtitle={role === "CUSTOMER" ? "Track every pickup from booking to recycling." : role === "OPERATOR" ? "Only requests assigned to you by the admin appear here." : "All customer requests across the platform."}
        action={role === "CUSTOMER" ? <Button asChild><Link href="/dashboard/request-pickup">New request</Link></Button> : undefined}
      />

      <Card className="mb-5 p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px_180px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={role === "ADMIN" ? "Search request no. or customer name…" : "Search by request number…"} className="flex h-11 w-full rounded-xl border border-input bg-white pl-10 pr-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring" aria-label="Search requests" />
          </div>
          <Dropdown
            ariaLabel="Filter by status"
            value={status || "__all"}
            onChange={(v) => setStatus(v === "__all" ? "" : v)}
            options={STATUSES.map((s) => ({ value: s || "__all", label: s ? s.replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : "All statuses" }))}
          />
          <Dropdown
            ariaLabel="Filter by payment status"
            value={paymentStatus || "__all"}
            onChange={(v) => setPaymentStatus(v === "__all" ? "" : v)}
            options={[{ value: "__all", label: "All payments" }, ...["UNPAID", "PENDING", "PAID", "FAILED"].map((s) => ({ value: s, label: s.toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) }))]}
          />
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data.length === 0 ? (
        <EmptyState title="No requests found" message={role === "CUSTOMER" ? "You have not created a collection request yet — book your first pickup in a minute." : "No requests match these filters."} action={role === "CUSTOMER" ? <Button asChild className="mt-2"><Link href="/dashboard/request-pickup">Request a pickup</Link></Button> : undefined} />
      ) : (
        <>
          <TableWrap>
            <table className="w-full min-w-[760px]">
              <thead className="border-b border-border bg-forest-50/70">
                <tr>
                  <th className={thClass}>Request no.</th>
                  {role !== "CUSTOMER" ? <th className={thClass}>Customer</th> : null}
                  {role === "ADMIN" ? <th className={thClass}>Operator</th> : null}
                  <th className={thClass}>Pickup</th>
                  <th className={thClass}>Categories</th>
                  <th className={thClass}>Est. fee</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Payment</th>
                  <th className={thClass}><span className="sr-only">View</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.map((r) => (
                  <tr key={r._id} className="transition hover:bg-forest-50/60">
                    <td className={tdClass}>
                      <Link href={`${basePath}/${r._id}`} className="font-bold text-forest-800 underline-offset-2 hover:underline">{r.requestNumber}</Link>
                      <span className="block text-[11px] font-medium text-muted-foreground">{formatDate(r.createdAt)}</span>
                    </td>
                    {role !== "CUSTOMER" ? <td className={tdClass}>{r.customerName || "—"}<span className="block text-[11px] text-muted-foreground">{r.areaName || r.city || ""}</span></td> : null}
                    {role === "ADMIN" ? <td className={tdClass}>{r.operatorName || <span className="text-muted-foreground">Not assigned</span>}</td> : null}
                    <td className={tdClass}>{formatDate(r.confirmedDate || r.preferredDate)}<span className="block text-[11px] text-muted-foreground">{r.confirmedTimeSlot || r.preferredTimeSlot}</span></td>
                    <td className={tdClass}>{r.items.map((i) => i.categoryName).join(", ")}</td>
                    <td className={tdClass}>{formatMoney(r.finalFee ?? r.estimatedFee)}{r.finalFee != null ? <span className="block text-[11px] font-semibold text-leaf">final</span> : null}</td>
                    <td className={tdClass}><StatusBadge value={r.status} /></td>
                    <td className={tdClass}><StatusBadge value={r.paymentStatus} /></td>
                    <td className={tdClass}><Button asChild size="sm" variant="outline"><Link href={`${basePath}/${r._id}`}>View</Link></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <p>{total} request{total === 1 ? "" : "s"} · page {page} of {totalPages}</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="size-4" /> Prev</Button>
              <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="size-4" /></Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
