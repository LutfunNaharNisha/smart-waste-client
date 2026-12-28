"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BadgeCheck, CalendarClock, Camera, CheckCircle2, ClipboardList, Loader2, Recycle, Wallet, XCircle } from "lucide-react";
import { apiFetch, uploadImage } from "@/lib/api";
import { sessionUser, useSession } from "@/lib/auth-client";
import type { CollectionRequest, Operator, RecyclingCenter, Role } from "@/lib/types";
import { TIME_SLOTS } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Dropdown } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";
import { SmartImage } from "@/components/common/SmartImage";

const FLOW = ["REQUESTED", "APPROVED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"] as const;
const FLOW_LABEL: Record<string, string> = {
  REQUESTED: "Requested", APPROVED: "Approved", SCHEDULED: "Scheduled", COLLECTED: "Collected",
  AWAITING_PAYMENT: "Awaiting payment", PAID: "Paid", COMPLETED: "Completed",
};

export function RequestDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const { data: session } = useSession();
  const user = sessionUser(session);
  const role = (user?.role || "CUSTOMER") as Role;
  const [reqDoc, setReqDoc] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [payBusy, setPayBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const [operators, setOperators] = useState<Operator[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [assignOperatorId, setAssignOperatorId] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [showReject, setShowReject] = useState(false);

  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleSlot, setScheduleSlot] = useState(TIME_SLOTS[0]);
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [collectNotes, setCollectNotes] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [proofBusy, setProofBusy] = useState(false);
  const [recycling, setRecycling] = useState<Record<string, { rec: string; non: string; center: string; notes: string }>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<CollectionRequest>(`/requests/${id}`);
      const doc = res.data!;
      setReqDoc(doc);
      setWeights(Object.fromEntries(doc.items.map((i) => [i.categoryId, i.actualWeight != null ? String(i.actualWeight) : ""])));
      setRecycling(Object.fromEntries(doc.items.map((i) => [i.categoryId, {
        rec: i.recyclableWeight != null ? String(i.recyclableWeight) : "",
        non: i.nonRecyclableWeight != null ? String(i.nonRecyclableWeight) : "",
        center: i.recyclingCenterId ? String(i.recyclingCenterId) : "",
        notes: i.processingNotes || "",
      }])));
      if (doc.confirmedDate) setScheduleDate(doc.confirmedDate.slice(0, 10));
      if (doc.confirmedTimeSlot) setScheduleSlot(doc.confirmedTimeSlot);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (role === "ADMIN") void apiFetch<Operator[]>("/users/admin/operators").then((r) => setOperators((r.data || []).filter((o) => o.status !== "INACTIVE"))).catch(() => undefined);
    if (role === "OPERATOR") void apiFetch<RecyclingCenter[]>("/recycling-centers").then((r) => setCenters(r.data || [])).catch(() => undefined);
  }, [role]);

  const act = async (fn: () => Promise<void>, okMsg: string) => {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      await fn();
      setNotice(okMsg);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const payNow = async () => {
    setPayBusy(true);
    setError("");
    try {
      const res = await apiFetch<{ url: string }>("/payments/initiate", { method: "POST", body: JSON.stringify({ requestId: id }) });
      if (res.data?.url) { window.location.href = res.data.url; return; }
      throw new Error("The payment gateway did not return a checkout link. Please try again.");
    } catch (e) {
      setError((e as Error).message);
      setPayBusy(false);
    }
  };

  const progress = useMemo(() => {
    if (!reqDoc) return 0;
    const idx = FLOW.indexOf(reqDoc.status as (typeof FLOW)[number]);
    if (idx >= 0) return idx;
    if (reqDoc.status === "COLLECTED") return 3;
    return 0;
  }, [reqDoc]);

  if (loading) return <div className="space-y-4"><Skeleton className="h-9 w-72" /><Skeleton className="h-44 w-full" /><Skeleton className="h-72 w-full" /></div>;
  if (!reqDoc) return <ErrorState message={error || "This collection request could not be loaded."} onRetry={() => void load()} />;

  const r = reqDoc;
  const backHref = role === "ADMIN" ? "/admin/requests" : role === "OPERATOR" ? "/operator/requests" : "/dashboard/requests";
  const actualTotal = r.items.reduce((s, i) => s + (i.actualWeight || 0), 0);
  const estTotal = r.items.reduce((s, i) => s + (i.estimatedWeight || 0), 0);
  const allProcessed = r.items.every((i) => i.processingStatus === "PROCESSED");
  const canCancelCustomer = role === "CUSTOMER" && ["REQUESTED", "APPROVED", "SCHEDULED"].includes(r.status);

  const finalFeePreview = r.items.reduce((sum, i) => sum + (Number(weights[i.categoryId]) || 0) * i.pricePerKg, 0);

  return (
    <div>
      <Link href={backHref} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:underline"><ArrowLeft className="size-4" /> Back to requests</Link>
      <PageTitle
        title={r.requestNumber}
        subtitle={`Booked ${formatDate(r.createdAt)} · ${r.areaName || r.city || "Service area"}`}
        action={(
          <div className="flex flex-wrap gap-2">
            <StatusBadge value={r.status} />
            <StatusBadge value={r.paymentStatus} />
          </div>
        )}
      />

      {error ? <div className="mb-4"><ErrorState message={error} onRetry={() => void load()} /></div> : null}
      {notice ? <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100" role="status">{notice}</p> : null}
      {r.status === "REJECTED" ? <p className="mb-4 flex gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-100"><XCircle className="mt-0.5 size-4 shrink-0" /> Rejected by admin{r.rejectionReason ? `: ${r.rejectionReason}` : ""}</p> : null}
      {r.status === "CANCELLED" ? <p className="mb-4 flex gap-2 rounded-2xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-700 ring-1 ring-zinc-200"><XCircle className="mt-0.5 size-4 shrink-0" /> This request was cancelled{r.cancellationReason ? `: ${r.cancellationReason}` : ""}</p> : null}

      {/* Timeline */}
      {r.status !== "REJECTED" && r.status !== "CANCELLED" ? (
        <Card className="mb-6 p-5 sm:p-6">
          <ol className="flex flex-col gap-4 sm:flex-row sm:gap-0" aria-label="Request progress">
            {FLOW.map((s, i) => {
              const done = i < progress || s === "COMPLETED" && r.status === "COMPLETED" || (s === "COLLECTED" && ["COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED"].includes(r.status));
              const current = s === r.status;
              return (
                <li key={s} className="relative flex flex-1 items-start gap-3 sm:block sm:text-center">
                  {i > 0 ? <span className={`absolute left-[17px] top-5 h-8 w-0.5 sm:left-0 sm:top-[17px] sm:h-0.5 sm:w-full ${i <= progress ? "bg-leaf" : "bg-forest-100"}`} aria-hidden="true" /> : null}
                  <span className={`relative z-10 mx-auto grid size-9 shrink-0 place-items-center rounded-full text-xs font-extrabold ${current ? "bg-forest-800 text-lime ring-4 ring-lime/40" : done ? "bg-leaf text-white" : "bg-forest-50 text-muted-foreground ring-1 ring-border"}`}>
                    {done && !current ? <CheckCircle2 className="size-4" /> : i + 1}
                  </span>
                  <span className={`text-xs font-bold sm:mt-2 sm:block ${current ? "text-forest-950" : "text-muted-foreground"}`}>{FLOW_LABEL[s]}</span>
                </li>
              );
            })}
          </ol>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          {/* Items */}
          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950"><ClipboardList className="size-5 text-forest-700" /> Waste items</h2>
            <div className="mt-4 space-y-3">
              {r.items.map((item) => (
                <div key={item.categoryId} className="flex gap-4 rounded-2xl border border-border p-4">
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl">
                    <SmartImage src={item.image || null} alt={item.categoryName} sizes="120px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-[15px] font-bold text-forest-950">{item.categoryName}</p>
                      <StatusBadge value={item.processingStatus || "PENDING"} />
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Estimated {item.estimatedWeight} kg · {formatMoney(item.pricePerKg)}/kg
                      {item.actualWeight != null ? <> · <strong className="text-forest-900">Collected {item.actualWeight} kg</strong></> : null}
                    </p>
                    {item.description ? <p className="mt-1 text-xs italic text-muted-foreground">“{item.description}”</p> : null}
                    {item.actualWeight != null ? (
                      <p className="mt-1.5 text-xs font-medium text-forest-800">
                        Recyclable {item.recyclableWeight ?? 0} kg · Non-recyclable {item.nonRecyclableWeight ?? 0} kg
                        {item.recyclingCenterName ? ` · ${item.recyclingCenterName}` : ""}
                        {item.processingNotes ? <span className="block italic text-muted-foreground">“{item.processingNotes}”</span> : null}
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-2 rounded-2xl bg-forest-50 p-4 text-sm sm:grid-cols-3">
              <p><span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Estimated weight</span><strong className="font-display text-forest-950">{estTotal} kg</strong></p>
              <p><span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Actual collected</span><strong className="font-display text-forest-950">{actualTotal ? `${actualTotal} kg` : "—"}</strong></p>
              <p><span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Estimated fee</span><strong className="font-display text-forest-950">{formatMoney(r.estimatedFee)}</strong></p>
            </div>
          </Card>

          {/* Admin actions */}
          {role === "ADMIN" && (r.status === "REQUESTED" || r.status === "APPROVED" || r.status === "SCHEDULED") ? (
            <Card className="p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-forest-950">{r.status === "REQUESTED" ? "Approve & assign operator" : "Reassign operator"}</h2>
              {r.status === "REQUESTED" ? <p className="mt-1 text-sm text-muted-foreground">Choose an active operator to approve this request. The customer and operator are notified.</p> : <p className="mt-1 text-sm text-muted-foreground">Collection has not started, so you can move this job to another operator.</p>}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Dropdown
                  ariaLabel="Select operator"
                  className="sm:flex-1"
                  value={assignOperatorId}
                  onChange={setAssignOperatorId}
                  placeholder="Select an operator…"
                  options={operators.map((o) => ({ value: o.id, label: `${o.name || o.email} (${o.email})` }))}
                />
                <Button disabled={busy || !assignOperatorId} onClick={() => void act(async () => {
                  await apiFetch(`/requests/${id}/${r.status === "REQUESTED" ? "approve" : "reassign"}`, { method: "PATCH", body: JSON.stringify({ operatorId: assignOperatorId }) });
                }, r.status === "REQUESTED" ? "Request approved and operator assigned." : "Operator reassigned.")}>
                  {busy ? <Loader2 className="size-4 animate-spin" /> : null} {r.status === "REQUESTED" ? "Approve & assign" : "Reassign"}
                </Button>
              </div>
              {operators.length === 0 ? <p className="mt-3 text-xs font-medium text-amber-800">No active operators yet — create one from Admin → Operators first.</p> : null}
              {["REQUESTED", "APPROVED"].includes(r.status) ? (
                <div className="mt-5 border-t border-border pt-4">
                  {!showReject ? (
                    <Button variant="outline" className="text-red-700 hover:bg-red-50" onClick={() => setShowReject(true)}>Reject request</Button>
                  ) : (
                    <div className="space-y-3">
                      <Field label="Rejection reason (shown to the customer)">
                        <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="e.g. This waste type is outside our service area…" />
                      </Field>
                      <div className="flex gap-2">
                        <Button variant="destructive" disabled={busy || rejectReason.trim().length < 3} onClick={() => void act(async () => { await apiFetch(`/requests/${id}/reject`, { method: "PATCH", body: JSON.stringify({ reason: rejectReason }) }); }, "Request rejected.")}>Confirm rejection</Button>
                        <Button variant="outline" onClick={() => setShowReject(false)}>Back</Button>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </Card>
          ) : null}

          {/* Operator: schedule */}
          {role === "OPERATOR" && ["APPROVED", "SCHEDULED"].includes(r.status) ? (
            <Card className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950"><CalendarClock className="size-5 text-forest-700" /> Confirm pickup schedule</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Confirmed pickup date"><Input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} /></Field>
                <Field label="Confirmed time slot">
                  <Dropdown ariaLabel="Confirmed time slot" value={scheduleSlot} onChange={setScheduleSlot} options={TIME_SLOTS.map((t) => ({ value: t, label: t }))} />
                </Field>
              </div>
              <Button className="mt-4" disabled={busy || !scheduleDate} onClick={() => void act(async () => {
                await apiFetch(`/requests/${id}/schedule`, { method: "PATCH", body: JSON.stringify({ confirmedDate: scheduleDate, confirmedTimeSlot: scheduleSlot }) });
              }, "Pickup schedule saved. The customer has been notified.")}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null} Save schedule
              </Button>
            </Card>
          ) : null}

          {/* Operator: collect */}
          {role === "OPERATOR" && ["SCHEDULED", "APPROVED"].includes(r.status) ? (
            <Card className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950"><BadgeCheck className="size-5 text-forest-700" /> Record waste collection</h2>
              <p className="mt-1 text-sm text-muted-foreground">Enter the actual weighed kilograms for each category. The final fee is calculated by the server from the saved price per kg — you cannot edit prices.</p>
              <div className="mt-4 space-y-3">
                {r.items.map((item) => (
                  <div key={item.categoryId} className="grid items-end gap-3 rounded-2xl border border-border p-4 sm:grid-cols-[1fr_160px]">
                    <div>
                      <p className="font-display text-[15px] font-bold text-forest-950">{item.categoryName}</p>
                      <p className="text-xs text-muted-foreground">Estimated {item.estimatedWeight} kg · {formatMoney(item.pricePerKg)}/kg · line total {formatMoney((Number(weights[item.categoryId]) || 0) * item.pricePerKg)}</p>
                    </div>
                    <Field label="Actual weight (kg)">
                      <Input type="number" min="0" step="0.1" inputMode="decimal" value={weights[item.categoryId] || ""} onChange={(e) => setWeights((w) => ({ ...w, [item.categoryId]: e.target.value }))} placeholder="0.0" />
                    </Field>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Collection notes (optional)"><Textarea value={collectNotes} onChange={(e) => setCollectNotes(e.target.value)} placeholder="Anything the customer should know…" /></Field>
                <Field label="Collection proof image (optional)" hint="Upload a photo of the collected waste.">
                  <div className="flex items-center gap-3">
                    <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-input bg-white px-3.5 text-sm font-semibold shadow-sm hover:bg-forest-50">
                      {proofBusy ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />} Upload photo
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={proofBusy} onChange={async (e) => {
                        const f = e.target.files?.[0]; if (!f) return;
                        setProofBusy(true);
                        try { setProofUrl(await uploadImage(f)); } catch (err) { setError((err as Error).message); } finally { setProofBusy(false); }
                      }} />
                    </label>
                    {proofUrl ? <span className="relative h-11 w-16 overflow-hidden rounded-xl ring-1 ring-border"><SmartImage src={proofUrl} alt="Collection proof" sizes="80px" /></span> : null}
                  </div>
                </Field>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-forest-950 px-5 py-4 text-white">
                <span className="text-sm font-semibold text-white/70">Final fee preview (server-verified on save)</span>
                <span className="font-display text-2xl font-extrabold text-lime">{formatMoney(finalFeePreview)}</span>
              </div>
              <Button className="mt-4" disabled={busy || r.items.some((i) => !(Number(weights[i.categoryId]) > 0))} onClick={() => void act(async () => {
                await apiFetch(`/requests/${id}/collect`, {
                  method: "PATCH",
                  body: JSON.stringify({
                    items: r.items.map((i) => ({ categoryId: i.categoryId, actualWeight: Number(weights[i.categoryId]) })),
                    collectionNotes: collectNotes, collectionProofImage: proofUrl,
                  }),
                });
              }, "Collection recorded. The final fee is ready and the customer has been notified to pay.")}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null} Save collection &amp; calculate final fee
              </Button>
            </Card>
          ) : null}

          {/* Operator: recycling */}
          {role === "OPERATOR" && r.status === "PAID" ? (
            <Card className="p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950"><Recycle className="size-5 text-forest-700" /> Waste sorting &amp; recycling</h2>
              <p className="mt-1 text-sm text-muted-foreground">For each category, recyclable + non-recyclable must equal the collected weight. Payment is verified, so recycling can now be recorded.</p>
              <div className="mt-4 space-y-4">
                {r.items.map((item) => {
                  const st = recycling[item.categoryId] || { rec: "", non: "", center: "", notes: "" };
                  const sum = (Number(st.rec) || 0) + (Number(st.non) || 0);
                  const ok = item.actualWeight != null && Math.abs(sum - item.actualWeight) < 0.01;
                  return (
                    <div key={item.categoryId} className={`rounded-2xl border p-4 ${item.processingStatus === "PROCESSED" ? "border-emerald-200 bg-emerald-50/50" : "border-border"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-[15px] font-bold text-forest-950">{item.categoryName} <span className="text-sm font-semibold text-muted-foreground">· collected {item.actualWeight} kg</span></p>
                        <StatusBadge value={item.processingStatus || "PENDING"} />
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <Field label="Recyclable (kg)"><Input type="number" min="0" step="0.1" value={st.rec} onChange={(e) => setRecycling((x) => ({ ...x, [item.categoryId]: { ...st, rec: e.target.value } }))} placeholder="0.0" /></Field>
                        <Field label="Non-recyclable (kg)"><Input type="number" min="0" step="0.1" value={st.non} onChange={(e) => setRecycling((x) => ({ ...x, [item.categoryId]: { ...st, non: e.target.value } }))} placeholder="0.0" /></Field>
                        <Field label="Recycling centre (optional)">
                          <Dropdown
                            ariaLabel="Recycling centre"
                            value={st.center || "__none"}
                            onChange={(v) => setRecycling((x) => ({ ...x, [item.categoryId]: { ...st, center: v === "__none" ? "" : v } }))}
                            options={[{ value: "__none", label: "None selected" }, ...centers.map((c) => ({ value: c._id, label: c.name }))]}
                          />
                        </Field>
                        <Field label="Processing notes"><Input value={st.notes} onChange={(e) => setRecycling((x) => ({ ...x, [item.categoryId]: { ...st, notes: e.target.value } }))} placeholder="Optional note" /></Field>
                      </div>
                      <p className={`mt-2 text-xs font-semibold ${ok ? "text-emerald-700" : "text-amber-700"}`}>
                        {ok ? "Weights balance ✓ — ready to save." : `Entered total ${Math.round(sum * 10) / 10} kg must equal collected ${item.actualWeight} kg.`}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button disabled={busy || r.items.some((i) => { const st = recycling[i.categoryId]; const sum = (Number(st?.rec) || 0) + (Number(st?.non) || 0); return !st || Math.abs(sum - (i.actualWeight || 0)) > 0.01; })} onClick={() => void act(async () => {
                  await apiFetch(`/requests/${id}/recycling`, {
                    method: "POST",
                    body: JSON.stringify({ items: r.items.map((i) => ({ categoryId: i.categoryId, recyclableWeight: Number(recycling[i.categoryId]?.rec || 0), nonRecyclableWeight: Number(recycling[i.categoryId]?.non || 0), recyclingCenterId: recycling[i.categoryId]?.center || "", processingNotes: recycling[i.categoryId]?.notes || "" })) }),
                  });
                }, "Recycling records saved.")}>
                  {busy ? <Loader2 className="size-4 animate-spin" /> : null} Save recycling records
                </Button>
                {allProcessed ? (
                  <Button variant="accent" disabled={busy} onClick={() => void act(async () => { await apiFetch(`/requests/${id}/complete`, { method: "PATCH" }); }, "Request marked COMPLETED. Thank you — the customer can now see the full recycling summary.")}>
                    Mark request completed
                  </Button>
                ) : null}
              </div>
            </Card>
          ) : null}

          {/* Collection proof + notes */}
          {r.collectionProofImage || r.collectionNotes ? (
            <Card className="p-5 sm:p-6">
              <h2 className="font-display text-lg font-bold text-forest-950">Collection record</h2>
              {r.collectionNotes ? <p className="mt-2 text-sm leading-relaxed text-muted-foreground">“{r.collectionNotes}”</p> : null}
              {r.collectionProofImage ? (
                <div className="relative mt-3 h-52 overflow-hidden rounded-2xl"><SmartImage src={r.collectionProofImage} alt="Collection proof photo" sizes="(max-width: 768px) 100vw, 640px" /></div>
              ) : null}
              <p className="mt-2 text-xs text-muted-foreground">Collected {formatDate(r.collectedAt)}</p>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-forest-950">Pickup details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Customer", `${r.customerName || "—"}${r.customerEmail ? ` · ${r.customerEmail}` : ""}${r.customerPhone ? ` · ${r.customerPhone}` : ""}`],
                ["Operator", r.operatorName ? `${r.operatorName}${r.operatorEmail ? ` · ${r.operatorEmail}` : ""}` : "Not assigned yet"],
                ["Address", r.pickupAddress],
                ["Area", `${r.areaName || "—"}${r.city ? `, ${r.city}` : ""}`],
                ["Preferred", `${formatDate(r.preferredDate)} · ${r.preferredTimeSlot}`],
                ["Confirmed", r.confirmedDate ? `${formatDate(r.confirmedDate)} · ${r.confirmedTimeSlot || ""}` : "Awaiting operator schedule"],
                ["Instructions", r.instructions || "None"],
              ].map(([k, v]) => (
                <div key={k} className="border-b border-border pb-2.5">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 font-medium leading-relaxed text-forest-950">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-forest-950">Fees &amp; payment</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-border pb-2.5"><dt className="text-muted-foreground">Estimated fee</dt><dd className="font-bold text-forest-950">{formatMoney(r.estimatedFee)}</dd></div>
              <div className="flex justify-between border-b border-border pb-2.5"><dt className="text-muted-foreground">Final fee</dt><dd className="font-bold text-forest-950">{r.finalFee != null ? formatMoney(r.finalFee) : "Calculated after collection"}</dd></div>
              <div className="flex justify-between border-b border-border pb-2.5"><dt className="text-muted-foreground">Payment status</dt><dd><StatusBadge value={r.paymentStatus} /></dd></div>
            </dl>
            {role === "CUSTOMER" && r.status === "AWAITING_PAYMENT" ? (
              <Button size="lg" variant="accent" className="mt-5 w-full" disabled={payBusy} onClick={() => void payNow()}>
                {payBusy ? <><Loader2 className="size-4 animate-spin" /> Opening secure checkout…</> : <><Wallet className="size-4" /> Pay {formatMoney(r.finalFee ?? r.estimatedFee)} now</>}
              </Button>
            ) : null}
            {role === "CUSTOMER" && r.paymentStatus === "PENDING" && r.status === "AWAITING_PAYMENT" ? (
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">A checkout is already in progress. Tap Pay again to continue to the secure gateway, or finish the open tab.</p>
            ) : null}
            {r.status === "PAID" || r.status === "COMPLETED" ? <p className="mt-4 flex gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100"><CheckCircle2 className="mt-0.5 size-4 shrink-0" /> Payment verified by the gateway.</p> : null}
            {canCancelCustomer ? (
              <Button variant="outline" className="mt-4 w-full text-red-700 hover:bg-red-50" onClick={() => setCancelOpen(true)}>Cancel this request</Button>
            ) : null}
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950"><Recycle className="size-5 text-forest-700" /> Recycling summary</h2>
            {r.items.some((i) => i.processingStatus === "PROCESSED") ? (
              <div className="mt-3 space-y-3 text-sm">
                {r.items.map((i) => (
                  <div key={i.categoryId} className="rounded-2xl bg-forest-50 p-3.5">
                    <p className="font-bold text-forest-950">{i.categoryName}</p>
                    <p className="mt-1 text-forest-900">Recyclable {i.recyclableWeight ?? 0} kg · Non-recyclable {i.nonRecyclableWeight ?? 0} kg{i.recyclingCenterName ? ` · ${i.recyclingCenterName}` : ""}</p>
                    <p className="mt-0.5"><StatusBadge value={i.processingStatus || "PENDING"} /></p>
                  </div>
                ))}
                {r.recyclingNotes ? <p className="italic text-muted-foreground">“{r.recyclingNotes}”</p> : null}
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">The sorting &amp; recycling record appears here after payment, once the operator processes each category.</p>
            )}
          </Card>
        </div>
      </div>

      <AnimatePresence>
        {cancelOpen ? (
          <ConfirmDialog
            open={cancelOpen}
            title="Cancel this request?"
            message="The request will be marked CANCELLED and the assigned operator will be notified. You can create a new request afterwards."
            confirmLabel="Yes, cancel request"
            busy={busy}
            onCancel={() => setCancelOpen(false)}
            onConfirm={async () => {
              setCancelOpen(false);
              await act(async () => { await apiFetch(`/requests/${id}/cancel`, { method: "PATCH", body: "{}" }); }, "Request cancelled.");
            }}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
