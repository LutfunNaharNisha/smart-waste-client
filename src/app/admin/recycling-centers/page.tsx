"use client";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { RecyclingCenter } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";

const schema = z.object({
  name: z.string().min(2, "Centre name is required"),
  address: z.string(),
  city: z.string(),
  phone: z.string(),
  description: z.string(),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

export default function AdminCentersPage() {
  const [data, setData] = useState<RecyclingCenter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<RecyclingCenter | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<RecyclingCenter | null>(null);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", address: "", city: "", phone: "", description: "", isActive: true } });

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData((await apiFetch<RecyclingCenter[]>("/recycling-centers/admin/all")).data || []); }
    catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const openCreate = () => { setEditing(null); reset({ name: "", address: "", city: "", phone: "", description: "", isActive: true }); setShowForm(true); };
  const openEdit = (c: RecyclingCenter) => { setEditing(c); reset({ name: c.name, address: c.address || "", city: c.city || "", phone: c.phone || "", description: c.description || "", isActive: c.isActive }); setShowForm(true); };

  const onSubmit = async (v: Values) => {
    setError(""); setNotice("");
    try {
      if (editing) await apiFetch(`/recycling-centers/admin/${editing._id}`, { method: "PATCH", body: JSON.stringify(v) });
      else await apiFetch("/recycling-centers/admin", { method: "POST", body: JSON.stringify(v) });
      setNotice(editing ? "Recycling centre updated." : "Recycling centre created — operators can now select it when recording recycling.");
      setShowForm(false); setEditing(null);
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const toggle = async (c: RecyclingCenter) => {
    setError("");
    try { await apiFetch(`/recycling-centers/admin/${c._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !c.isActive }) }); await load(); }
    catch (e) { setError((e as Error).message); }
  };

  const doDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try { await apiFetch(`/recycling-centers/admin/${deleting._id}`, { method: "DELETE" }); setNotice("Recycling centre deleted."); setDeleting(null); await load(); }
    catch (e) { setError((e as Error).message); setDeleting(null); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Recycling centres" subtitle="Operators pick from active centres when recording where sorted waste was processed." action={<Button onClick={openCreate}><Plus className="size-4" /> New centre</Button>} />
      {notice ? <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100" role="status">{notice}</p> : null}
      {error ? <div className="mb-4"><ErrorState message={error} onRetry={() => void load()} /></div> : null}

      <AnimatePresence>
        {showForm ? (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mb-6">
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-forest-950">{editing ? `Edit ${editing.name}` : "Create recycling centre"}</h2>
                <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 hover:bg-forest-50" aria-label="Close form"><X className="size-5" /></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="Centre name" error={errors.name?.message}><Input id="c-name" {...register("name")} placeholder="e.g. Dhaka Recycling Hub" /></Field>
                <Field label="City"><Input id="c-city" {...register("city")} placeholder="e.g. Dhaka" /></Field>
                <Field label="Address"><Input id="c-address" {...register("address")} placeholder="Street / industrial area" /></Field>
                <Field label="Phone"><Input id="c-phone" {...register("phone")} placeholder="+880 …" /></Field>
                <div className="sm:col-span-2"><Field label="Description / materials handled"><Textarea id="c-desc" {...register("description")} placeholder="What this centre processes…" /></Field></div>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-forest-950 sm:col-span-2">
                  <input type="checkbox" className="size-4 accent-[#16a34a]" {...register("isActive")} /> Active — selectable by operators
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : editing ? "Save changes" : "Create centre"}</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      : data.length === 0 ? <EmptyState title="No recycling centres yet" message="Add your first partner centre so operators can record processing destinations." action={<Button className="mt-2" onClick={openCreate}><Plus className="size-4" /> New centre</Button>} />
      : (
        <TableWrap>
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Centre</th><th className={thClass}>Location</th><th className={thClass}>Phone</th><th className={thClass}>Status</th><th className={thClass}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.map((c) => (
                <tr key={c._id} className="hover:bg-forest-50/60">
                  <td className={tdClass}><strong className="font-display text-forest-950">{c.name}</strong><span className="block max-w-[240px] truncate text-xs font-normal text-muted-foreground">{c.description || "—"}</span></td>
                  <td className={tdClass}>{[c.address, c.city].filter(Boolean).join(", ") || "—"}</td>
                  <td className={tdClass}>{c.phone || "—"}</td>
                  <td className={tdClass}><StatusBadge value={c.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                  <td className={tdClass}>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => void toggle(c)}>{c.isActive ? "Deactivate" : "Activate"}</Button>
                      <Button size="sm" variant="outline" onClick={() => openEdit(c)}><Pencil className="size-3.5" /> Edit</Button>
                      <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}><Trash2 className="size-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}

      <ConfirmDialog open={Boolean(deleting)} title="Delete this centre?" message={`"${deleting?.name}" will be permanently deleted. Centres used in recycling records cannot be deleted — deactivate them instead.`} confirmLabel="Delete centre" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void doDelete()} />
    </div>
  );
}
