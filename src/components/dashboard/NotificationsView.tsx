"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { AppNotification } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { EmptyState, ErrorState, PageTitle } from "@/components/common/shared";

export function NotificationsView() {
  const [data, setData] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<AppNotification[]>("/notifications?limit=50");
      setData(res.data || []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const markAll = async () => {
    await apiFetch("/notifications/read-all", { method: "PATCH" }).catch(() => undefined);
    setData((d) => d.map((n) => ({ ...n, isRead: true })));
  };
  const markOne = async (id: string) => {
    await apiFetch(`/notifications/${id}/read`, { method: "PATCH" }).catch(() => undefined);
    setData((d) => d.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
  };

  return (
    <div>
      <PageTitle
        title="Notifications"
        subtitle="Pickup updates, payment confirmations and recycling results for your account."
        action={<Button variant="outline" size="sm" onClick={() => void markAll()}><CheckCheck className="size-4" /> Mark all read</Button>}
      />
      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)}</div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : data.length === 0 ? (
        <EmptyState title="No notifications yet" message="Updates about your requests will appear here." />
      ) : (
        <div className="space-y-3">
          {data.map((n) => (
            <Card key={n._id} className={`flex gap-4 p-4 sm:p-5 ${n.isRead ? "" : "ring-1 ring-forest-200"}`}>
              <span className={`grid size-10 shrink-0 place-items-center rounded-full ${n.isRead ? "bg-forest-50 text-forest-700" : "bg-forest-800 text-lime"}`}><Bell className="size-4" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-[15px] font-bold text-forest-950">{n.title}</p>
                  {!n.isRead ? <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-extrabold text-forest-950">NEW</span> : null}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{n.message}</p>
                <p className="mt-1.5 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                {!n.isRead ? <Button size="sm" variant="ghost" onClick={() => void markOne(n._id)}>Mark read</Button> : null}
                {n.link ? <Button asChild size="sm" variant="outline"><Link href={n.link}>Open</Link></Button> : null}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
