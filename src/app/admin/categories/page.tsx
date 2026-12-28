"use client";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { apiFetch, uploadImage } from "@/lib/api";
import type { Category } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";
import { SmartImage } from "@/components/common/SmartImage";

const schema = z.object({
  name: z.string().min(2, "Category name is required"),
  description: z.string().min(5, "Description is required"),
  image: z.string().url("Upload an image or paste a valid image URL"),
  examples: z.string(),
  pricePerKg: z.coerce.number().min(0, "Price must be 0 or more"),
  isActive: z.boolean(),
});
type Values = z.infer<typeof schema>;

export default function AdminCategoriesPage() {
  const [data, setData] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", description: "", image: "", examples: "", pricePerKg: 0, isActive: true },
  });
  const imageValue = watch("image");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<Category[]>("/categories?scope=all");
      setData(res.data || []);
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const openCreate = () => { setEditing(null); reset({ name: "", description: "", image: "", examples: "", pricePerKg: 0, isActive: true }); setShowForm(true); };
  const openEdit = (c: Category) => {
    setEditing(c);
    reset({ name: c.name, description: c.description, image: c.image, examples: (c.examples || []).join(", "), pricePerKg: c.pricePerKg, isActive: c.isActive });
    setShowForm(true);
  };

  const onUpload = async (file?: File | null) => {
    if (!file) return;
    setUploading(true);
    try { setValue("image", await uploadImage(file), { shouldValidate: true }); }
    catch (e) { setError((e as Error).message); }
    finally { setUploading(false); }
  };

  const onSubmit = async (v: Values) => {
    setError(""); setNotice("");
    const payload = { name: v.name.trim(), description: v.description.trim(), image: v.image, examples: v.examples.split(",").map((s) => s.trim()).filter(Boolean), pricePerKg: Number(v.pricePerKg), isActive: v.isActive };
    try {
      if (editing) await apiFetch(`/categories/admin/${editing._id}`, { method: "PATCH", body: JSON.stringify(payload) });
      else await apiFetch("/categories/admin", { method: "POST", body: JSON.stringify(payload) });
      setNotice(editing ? "Category updated." : "Category created — it now appears on the public site if active.");
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const toggleActive = async (c: Category) => {
    setError(""); setNotice("");
    try {
      await apiFetch(`/categories/admin/${c._id}`, { method: "PATCH", body: JSON.stringify({ isActive: !c.isActive }) });
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const doDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiFetch(`/categories/admin/${deleting._id}`, { method: "DELETE" });
      setNotice("Category deleted.");
      setDeleting(null);
      await load();
    } catch (e) { setError((e as Error).message); setDeleting(null); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Waste categories" subtitle="These live records power Services, Categories and the customer booking form. Deactivate (don't delete) categories already used in requests." action={<Button onClick={openCreate}><Plus className="size-4" /> New category</Button>} />
      {notice ? <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100" role="status">{notice}</p> : null}
      {error ? <div className="mb-4"><ErrorState message={error} onRetry={() => void load()} /></div> : null}

      <AnimatePresence>
        {showForm ? (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mb-6">
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-forest-950">{editing ? `Edit ${editing.name}` : "Create category"}</h2>
                <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 hover:bg-forest-50" aria-label="Close form"><X className="size-5" /></button>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="Category name" error={errors.name?.message}><Input id="name" {...register("name")} placeholder="e.g. Plastic Waste" /></Field>
                <Field label="Price per kg (৳)" error={errors.pricePerKg?.message}><Input id="pricePerKg" type="number" min="0" step="0.5" {...register("pricePerKg")} /></Field>
                <div className="sm:col-span-2"><Field label="Description" error={errors.description?.message}><Textarea id="description" {...register("description")} placeholder="What belongs in this category…" /></Field></div>
                <Field label="Accepted examples (comma separated)" hint="Shown on the public category page."><Input id="examples" {...register("examples")} placeholder="PET bottles, Containers, Packaging" /></Field>
                <Field label="Category image *" error={errors.image?.message} hint="Upload via ImageBB or paste an image URL.">
                  <div className="flex gap-2">
                    <Input id="image" {...register("image")} placeholder="https://… or upload →" />
                    <label className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-input bg-white px-3 text-sm font-semibold shadow-sm hover:bg-forest-50">
                      {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />} Upload
                      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={uploading} onChange={(e) => void onUpload(e.target.files?.[0])} />
                    </label>
                  </div>
                </Field>
                {imageValue ? (
                  <div className="relative h-36 overflow-hidden rounded-2xl sm:col-span-2"><SmartImage src={imageValue} alt="Category preview" sizes="(max-width: 768px) 100vw, 720px" /></div>
                ) : null}
                <label className="flex items-center gap-2.5 text-sm font-semibold text-forest-950 sm:col-span-2">
                  <input type="checkbox" className="size-4 accent-[#16a34a]" {...register("isActive")} /> Active — shown on the public site and bookable by customers
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit" disabled={isSubmitting || uploading}>{isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : editing ? "Save changes" : "Create category"}</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      : data.length === 0 ? <EmptyState title="No categories yet" message="Create your first waste category — customers will see it immediately when active." action={<Button className="mt-2" onClick={openCreate}><Plus className="size-4" /> New category</Button>} />
      : (
        <TableWrap>
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Category</th><th className={thClass}>Price / kg</th><th className={thClass}>Examples</th><th className={thClass}>Status</th><th className={thClass}><span className="sr-only">Actions</span></th></tr></thead>
            <tbody className="divide-y divide-border">
              {data.map((c) => (
                <tr key={c._id} className="hover:bg-forest-50/60">
                  <td className={tdClass}>
                    <div className="flex items-center gap-3">
                      <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg"><SmartImage src={c.image} alt={c.name} sizes="80px" /></span>
                      <span><strong className="font-display text-forest-950">{c.name}</strong><span className="block max-w-[260px] truncate text-xs font-normal text-muted-foreground">{c.description}</span></span>
                    </div>
                  </td>
                  <td className={tdClass}>{formatMoney(c.pricePerKg)}</td>
                  <td className={tdClass}><span className="block max-w-[220px] truncate text-xs">{(c.examples || []).join(", ") || "—"}</span></td>
                  <td className={tdClass}><StatusBadge value={c.isActive ? "ACTIVE" : "INACTIVE"} /></td>
                  <td className={tdClass}>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => void toggleActive(c)}>{c.isActive ? "Deactivate" : "Activate"}</Button>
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

      <ConfirmDialog open={Boolean(deleting)} title="Delete this category?" message={`"${deleting?.name}" will be permanently deleted. If it is already used in collection requests, the server will refuse and you should deactivate it instead.`} confirmLabel="Delete category" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void doDelete()} />
    </div>
  );
}
