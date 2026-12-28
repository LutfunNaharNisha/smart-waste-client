"use client";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { ServiceArea } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";

const schema = z.object({
  name: z.string().min(2, "Area name is required"),
  city: z.string().min(2, "City is required"),
  description: z.string(),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

export default function AdminAreasPage() {
  const [data, setData] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<ServiceArea | null>(null);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", city: "", description: "", isActive: true } });

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { setData((await apiFetch<ServiceArea[]>("/areas?scope=all")).data || []); }
    catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const openCreate = () => { setEditing(null); reset({ name: "", city: "", description: "", isActive: true }); setShowForm(true); };
  const openEdit = (a: ServiceArea) => { setEditing(a); reset({ name: a.name, city: a.city, description: a.description || "", isActive: a.isActive }); setShowForm(true); };

  const onSubmit = async (v: Values) => {
    setError(""); setNotice("");
    try {
      if (editing) await apiFetch(`/areas/admin/${editing._id}`, { method: "PATCH", body: JSON.stringify(v) });
      else await apiFetch("/areas/admin", { method: "POST", body: JSON.stringify(v) });
      setNotice(editing ? "Service area updated." : "Service area created — customers can now book pickups there (when active).");
      setShowForm(false); setEditing(null);
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const toggle = async (a: ServiceArea) => {
    setError("");
    try { await apiFetch(`/areas/admin/${a._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !a.isActive }) }); await load(); }
    catch (e) { setError((e as Error).message); }
  };

  const doDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try { await apiFetch(`/areas/admin/${deleting._id}`, { method: "DELETE" }); setNotice("Area deleted."); setDeleting(null); await load(); }
    catch (e) { setError((e as Error).message); setDeleting(null); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Service areas" subtitle="Customers can only request collection from active areas. Deactivate areas already used in requests instead of deleting them." action={<Button onClick={openCreate}><Plus className="size-4" /> New area</Button>} />
      {notice ? <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100" role="status">{notice}</p> : null}
      {error ? <div className="mb-4"><ErrorState message={error} onRetry={() => void load()} /></div> : null}

      <AnimatePresence>
        {showForm ? (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mb-6">
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-forest-950">{editing ? `Edit ${editing.name}` : "Create service area"}</h2>
                <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 hover:bg-forest-50" aria-label="Close form"><X className="size-5" /></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="Area name" error={errors.name?.message}><Input id="area-name" {...register("name")} placeholder="e.g. Mirpur 10" /></Field>
                <Field label="City / district" error={errors.city?.message}><Input id="area-city" {...register("city")} placeholder="e.g. Dhaka" /></Field>
                <div className="sm:col-span-2"><Field label="Short description"><Textarea id="area-desc" {...register("description")} placeholder="Which neighbourhoods or roads this covers…" /></Field></div>
                <label className="flex items-center gap-2.5 text-sm font-semibold text-forest-950 sm:col-span-2">
                  <input type="checkbox" className="size-4 accent-[#16a34a]" {...register("isActive")} /> Active — available in the customer booking form
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : editing ? "Save changes" : "Create area"}</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      : data.length === 0 ? <EmptyState title="No service areas yet" message="Add the first area so customers can book pickups." action={<Button className="mt-2" onClick={openCreate}><Plus className="size-4" /> New area</Button>} />
      : (
        <TableWrap>
          <table className="w-full min-w-[680px]">
            <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Area</th><th className={thClass}>City</th><th className={thClass}>Description</th><th className={thClass}>Status</th><th className={thClass}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.map((a) => (
                <tr key={a._id} className="hover:bg-forest-50/60">
                  <td className={tdClass}><strong className="font-display text-forest-950">{a.name}</strong></td>
                  <td className={tdClass}>{a.city}</td>
                  <td className={tdClass}><span className="block max-w-[280px] truncate text-xs">{a.description || "—"}</span></td>
                  <td className={tdClass}><StatusBadge value={a.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                  <td className={tdClass}>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => void toggle(a)}>{a.isActive ? "Deactivate" : "Activate"}</Button>
                      <Button size="sm" variant="outline" onClick={() => openEdit(a)}><Pencil className="size-3.5" /> Edit</Button>
                      <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleting(a)} aria-label={`Delete ${a.name}`}><Trash2 className="size-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}

      <ConfirmDialog open={Boolean(deleting)} title="Delete this area?" message={`"${deleting?.name}" will be permanently deleted. Areas used in collection requests cannot be deleted — deactivate them instead.`} confirmLabel="Delete area" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void doDelete()} />
    </div>
  );
}
