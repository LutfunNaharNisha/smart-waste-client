"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Recycle } from "lucide-react";
import { apiFetch, qs } from "@/lib/api";
import type { CollectionRequest, Paginated } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";

export default function OperatorRecyclingPage() {
  const [data, setData] = useState<CollectionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = (await apiFetch<CollectionRequest[]>(`/requests${qs({ status: "PAID", limit: 50 })}`)) as unknown as Paginated<CollectionRequest>;
      setData(res.data || []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  return (
    <div>
      <PageTitle title="Recycling" subtitle="Paid requests awaiting sorting. Open a request to record recyclable vs non-recyclable weights per category, then mark it completed." />
      {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      : error ? <ErrorState message={error} onRetry={() => void load()} />
      : data.length === 0 ? (
        <EmptyState title="Nothing to recycle yet" message="Requests appear here after the customer pays the verified final fee. You will also get a notification." />
      ) : (
        <TableWrap>
          <table className="w-full min-w-[680px]">
            <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Request</th><th className={thClass}>Customer</th><th className={thClass}>Collected</th><th className={thClass}>Processing</th><th className={thClass}><span className="sr-only">Open</span></th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.map((r) => {
                const done = r.items.filter((i) => i.processingStatus === "PROCESSED").length;
                return (
                  <tr key={r._id} className="hover:bg-forest-50/60">
                    <td className={tdClass}><span className="inline-flex items-center gap-2 font-bold text-forest-800"><Recycle className="size-4 text-leaf" />{r.requestNumber}</span><span className="block text-[11px] text-muted-foreground">{r.items.map((i) => i.categoryName).join(", ")}</span></td>
                    <td className={tdClass}>{r.customerName || "—"}</td>
                    <td className={tdClass}>{formatDate(r.collectedAt)}<span className="block text-[11px] text-muted-foreground">{r.items.reduce((s, i) => s + (i.actualWeight || 0), 0)} kg</span></td>
                    <td className={tdClass}>{done}/{r.items.length} processed <span className="ml-1"><StatusBadge value={done === r.items.length ? "PROCESSED" : "PENDING"} /></span></td>
                    <td className={tdClass}><Button asChild size="sm"><Link href={`/operator/requests/${r._id}`}>Record recycling</Link></Button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
      )}
      <div className="mt-4"><Card className="p-4 text-xs leading-relaxed text-muted-foreground">Validation: recyclable + non-recyclable must equal the actual collected weight for every category, and a request can only be completed when all categories are PROCESSED.</Card></div>
    </div>
  );
}
