"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Check, ClipboardList, Loader2, MapPin } from "lucide-react";
import { apiFetch, publicFetch, uploadImage } from "@/lib/api";
import type { Category, CollectionRequest, ServiceArea } from "@/lib/types";
import { TIME_SLOTS } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Dropdown } from "@/components/ui/select";
import { ErrorState, PageTitle } from "@/components/common/shared";
import { SmartImage } from "@/components/common/SmartImage";

const STEP_LABELS = ["Categories", "Quantities", "Pickup details", "Review"];

interface DraftItem { categoryId: string; weight: string; description: string; image: string }

function PickupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const preset = params.get("category") || "";

  const [categories, setCategories] = useState<Category[] | null>(null);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loadError, setLoadError] = useState("");
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>(preset ? [preset] : []);
  const [items, setItems] = useState<Record<string, DraftItem>>({});
  const [address, setAddress] = useState("");
  const [areaId, setAreaId] = useState("");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<CollectionRequest | null>(null);
  const [uploadingFor, setUploadingFor] = useState("");

  useEffect(() => {
    void (async () => {
      const [cats, ars] = await Promise.all([publicFetch<Category[]>("/categories"), publicFetch<ServiceArea[]>("/areas")]);
      if (!cats) setLoadError("We could not load waste categories. Please confirm the backend is running, then refresh this page.");
      else setCategories(cats);
      if (ars) setAreas(ars);
    })();
  }, []);

  useEffect(() => { if (preset && categories?.some((c) => c._id === preset)) setSelected([preset]); }, [preset, categories]);

  const toggle = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
    setItems((prev) => ({ ...prev, [id]: prev[id] || { categoryId: id, weight: "", description: "", image: "" } }));
  };

  const catById = useMemo(() => new Map((categories || []).map((c) => [c._id, c])), [categories]);
  const chosen = selected.map((id) => catById.get(id)).filter(Boolean) as Category[];
  const estimatedFee = chosen.reduce((sum, c) => sum + (Number(items[c._id]?.weight) || 0) * c.pricePerKg, 0);
  const area = areas.find((a) => a._id === areaId);
  const today = new Date().toISOString().slice(0, 10);

  const validateStep = (): string => {
    if (step === 0 && selected.length === 0) return "Select at least one waste category to continue.";
    if (step === 1 && chosen.some((c) => !(Number(items[c._id]?.weight) > 0))) return "Enter an estimated weight in kilograms for every selected category.";
    if (step === 2) {
      if (address.trim().length < 5) return "Enter your full pickup address.";
      if (!areaId) return "Select your service area — only active EcoCycle areas can be booked.";
      if (!date) return "Choose your preferred pickup date.";
      if (date < today) return "Pickup date cannot be in the past.";
    }
    return "";
  };

  const next = () => { const e = validateStep(); if (e) return setFormError(e); setFormError(""); setStep((s) => Math.min(3, s + 1)); };
  const back = () => { setFormError(""); setStep((s) => Math.max(0, s - 1)); };

  const onUpload = async (catId: string, file?: File | null) => {
    if (!file) return;
    setUploadingFor(catId);
    try {
      const url = await uploadImage(file);
      setItems((prev) => ({ ...prev, [catId]: { ...(prev[catId] || { categoryId: catId, weight: "", description: "", image: "" }), image: url } }));
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setUploadingFor("");
    }
  };

  const submit = async () => {
    setFormError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<CollectionRequest>("/requests", {
        method: "POST",
        body: JSON.stringify({
          items: chosen.map((c) => ({
            categoryId: c._id,
            estimatedWeight: Number(items[c._id]?.weight),
            description: items[c._id]?.description || "",
            image: items[c._id]?.image || "",
          })),
          pickupAddress: address.trim(), areaId, preferredDate: date, preferredTimeSlot: slot, instructions: instructions.trim(),
        }),
      });
      setCreated(res.data!);
    } catch (e) {
      setFormError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div className="mx-auto max-w-xl py-6 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="rounded-3xl border border-border bg-card p-8 shadow-lift">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-forest-800 text-lime"><Check className="size-8" /></span>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-950">Request submitted</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your request <strong className="text-forest-950">{created.requestNumber}</strong> is now with our admin team for approval and operator assignment. Estimated fee: <strong className="text-forest-950">{formatMoney(created.estimatedFee)}</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <Button asChild><Link href={`/dashboard/requests/${created._id}`}>Track my request</Link></Button>
            <Button asChild variant="outline"><Link href="/dashboard">Go to dashboard</Link></Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      <PageTitle title="Request waste collection" subtitle="Five quick steps — your estimated fee updates live from current catalogue prices." />

      {/* Stepper */}
      <ol className="mb-6 flex items-center gap-2 sm:gap-3" aria-label="Progress">
        {STEP_LABELS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
            <span className={`grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-extrabold transition ${i < step ? "bg-leaf text-white" : i === step ? "bg-forest-800 text-lime ring-4 ring-lime/30" : "bg-white text-muted-foreground ring-1 ring-border"}`}>
              {i < step ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={`hidden text-sm font-bold sm:block ${i === step ? "text-forest-950" : "text-muted-foreground"}`}>{label}</span>
            {i < STEP_LABELS.length - 1 ? <span className={`mx-1 h-0.5 flex-1 rounded ${i < step ? "bg-leaf" : "bg-forest-100"}`} aria-hidden="true" /> : null}
          </li>
        ))}
      </ol>

      {formError ? <p className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 ring-1 ring-red-100" role="alert">{formError}</p> : null}

      {loadError ? <ErrorState message={loadError} onRetry={() => window.location.reload()} /> : categories === null ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52" />)}</div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            {step === 0 ? (
              <div>
                <p className="mb-4 text-sm text-muted-foreground">Select one or more waste categories for this pickup. Only active categories can be booked.</p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {categories.map((c) => {
                    const on = selected.includes(c._id);
                    return (
                      <button key={c._id} type="button" onClick={() => toggle(c._id)} aria-pressed={on} className={`group overflow-hidden rounded-3xl border bg-card text-left shadow-card transition hover:-translate-y-0.5 ${on ? "border-forest-700 ring-2 ring-forest-700" : "border-border"}`}>
                        <div className="relative h-36">
                          <SmartImage src={c.image} alt={c.name} sizes="(max-width: 768px) 100vw, 360px" />
                          <span className={`absolute right-3 top-3 grid size-7 place-items-center rounded-full shadow ${on ? "bg-lime text-forest-950" : "bg-white/90 text-forest-900"}`}>{on ? <Check className="size-4" /> : <span className="size-3 rounded-full border-2 border-current" />}</span>
                        </div>
                        <div className="p-4">
                          <p className="font-display text-[15px] font-bold text-forest-950">{c.name}</p>
                          <p className="mt-0.5 text-sm text-muted-foreground">{formatMoney(c.pricePerKg)} / kg</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <Card className="p-5 sm:p-6">
                <p className="text-sm leading-relaxed text-muted-foreground">Enter the <strong className="text-forest-950">estimated</strong> weight for each category. This is used for planning and the estimated fee — the operator records the actual weight at pickup, and the final fee is recalculated from that.</p>
                <div className="mt-5 space-y-4">
                  {chosen.map((c) => (
                    <div key={c._id} className="rounded-2xl border border-border p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-[15px] font-bold text-forest-950">{c.name}</p>
                        <span className="rounded-full bg-forest-50 px-3 py-1 text-xs font-bold text-forest-800">{formatMoney(c.pricePerKg)}/kg</span>
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        <Field label="Estimated weight (kg) *">
                          <Input type="number" min="0" step="0.1" inputMode="decimal" placeholder="e.g. 10" value={items[c._id]?.weight || ""} onChange={(e) => setItems((p) => ({ ...p, [c._id]: { ...(p[c._id] || { categoryId: c._id, weight: "", description: "", image: "" }), weight: e.target.value } }))} />
                        </Field>
                        <Field label="Description (optional)">
                          <Input value={items[c._id]?.description || ""} onChange={(e) => setItems((p) => ({ ...p, [c._id]: { ...(p[c._id] || { categoryId: c._id, weight: "", description: "", image: "" }), description: e.target.value } }))} placeholder="e.g. 2 bags of bottles" />
                        </Field>
                        <Field label="Waste photo (optional)">
                          <label className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-input bg-white px-3 text-sm font-semibold shadow-sm hover:bg-forest-50">
                            {uploadingFor === c._id ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
                            {items[c._id]?.image ? "Photo added ✓" : "Upload photo"}
                            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={uploadingFor === c._id} onChange={(e) => void onUpload(c._id, e.target.files?.[0])} />
                          </label>
                        </Field>
                      </div>
                      <p className="mt-2 text-right text-xs font-semibold text-muted-foreground">Line estimate: <strong className="text-forest-950">{formatMoney((Number(items[c._id]?.weight) || 0) * c.pricePerKg)}</strong></p>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            {step === 2 ? (
              <Card className="p-5 sm:p-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field label="Pickup address *">
                      <Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House / flat, road, landmark…" />
                    </Field>
                  </div>
                  <Field label="Service area *">
                    <Dropdown
                      ariaLabel="Service area"
                      value={areaId}
                      onChange={setAreaId}
                      placeholder={areas.length ? "Select your area…" : "No service areas available"}
                      disabled={areas.length === 0}
                      options={areas.map((a) => ({ value: a._id, label: `${a.name} — ${a.city}` }))}
                    />
                    {areas.length === 0 ? <p className="mt-1.5 text-xs font-medium text-amber-700">No active service areas loaded. Ask the admin to add your area, or refresh the page.</p> : null}
                  </Field>
                  <Field label="Preferred pickup date *">
                    <Input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
                  </Field>
                  <Field label="Preferred time slot *">
                    <Dropdown ariaLabel="Preferred time slot" value={slot} onChange={setSlot} options={TIME_SLOTS.map((t) => ({ value: t, label: t }))} />
                  </Field>
                  <Field label="Additional instructions (optional)" hint="Gate codes, floor, who to call, etc.">
                    <Textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Anything the operator should know…" />
                  </Field>
                </div>
                {area?.description ? <p className="mt-4 flex gap-2 rounded-2xl bg-forest-50 px-4 py-3 text-xs leading-relaxed text-forest-900"><MapPin className="mt-0.5 size-4 shrink-0 text-leaf" /> {area.description}</p> : null}
              </Card>
            ) : null}

            {step === 3 ? (
              <Card className="p-5 sm:p-6">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-forest-950"><ClipboardList className="size-5 text-forest-700" /> Review your request</h2>
                <div className="mt-4 overflow-x-auto rounded-2xl border border-border">
                  <table className="w-full min-w-[520px] text-sm">
                    <thead className="bg-forest-50/70 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      <tr><th className="px-4 py-3">Category</th><th className="px-4 py-3">Est. weight</th><th className="px-4 py-3">Unit price</th><th className="px-4 py-3 text-right">Estimate</th></tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {chosen.map((c) => (
                        <tr key={c._id}>
                          <td className="px-4 py-3 font-semibold text-forest-950">{c.name}{items[c._id]?.description ? <span className="block text-xs font-normal italic text-muted-foreground">“{items[c._id].description}”</span> : null}</td>
                          <td className="px-4 py-3">{items[c._id]?.weight || 0} kg</td>
                          <td className="px-4 py-3">{formatMoney(c.pricePerKg)}/kg</td>
                          <td className="px-4 py-3 text-right font-bold text-forest-950">{formatMoney((Number(items[c._id]?.weight) || 0) * c.pricePerKg)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                  {[
                    ["Pickup address", address], ["Service area", area ? `${area.name}, ${area.city}` : "—"],
                    ["Preferred pickup", `${formatDate(date)} · ${slot}`], ["Instructions", instructions || "None"],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-2xl bg-forest-50/70 p-4"><dt className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="mt-1 font-medium leading-relaxed text-forest-950">{v}</dd></div>
                  ))}
                </dl>
                <div className="mt-5 flex items-end justify-between rounded-2xl bg-forest-950 px-5 py-4 text-white">
                  <span className="text-sm font-semibold text-white/70">Estimated collection fee</span>
                  <span className="font-display text-3xl font-extrabold text-lime">{formatMoney(estimatedFee)}</span>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">The final fee is calculated after collection from the actual weighed weight × the prices saved above. Nothing is charged yet — payment happens after the operator records collection.</p>
              </Card>
            ) : null}
          </motion.div>
        </AnimatePresence>
      )}

      {!loadError && categories !== null ? (
        <div className="mt-6 flex items-center justify-between gap-3">
          <Button variant="outline" onClick={back} disabled={step === 0 || submitting}><ArrowLeft className="size-4" /> Back</Button>
          <p className="hidden text-sm font-semibold text-muted-foreground sm:block">{step < 3 ? `Step ${step + 1} of 4 · ${STEP_LABELS[step]}` : `Estimated fee ${formatMoney(estimatedFee)}`}</p>
          {step < 3 ? (
            <Button onClick={next}>Continue <ArrowRight className="size-4" /></Button>
          ) : (
            <Button variant="accent" onClick={() => void submit()} disabled={submitting || chosen.length === 0}>
              {submitting ? <><Loader2 className="size-4 animate-spin" /> Submitting…</> : <><Check className="size-4" /> Submit request</>}
            </Button>
          )}
        </div>
      ) : null}
      <p className="mt-3 text-center text-xs text-muted-foreground">You cannot assign an operator or approve your own request — our admin team handles that next. <Link href="/dashboard/requests" className="font-semibold text-forest-800 underline">View my requests</Link></p>
    </div>
  );
}

export default function RequestPickupPage() {
  return <Suspense fallback={null}><PickupInner /></Suspense>;
}
