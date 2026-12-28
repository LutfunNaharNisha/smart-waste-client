"use client";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Pencil, Plus, Trash2, UserPlus, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Operator } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { EmptyState, ErrorState, PageTitle, TableWrap, tdClass, thClass } from "@/components/common/shared";

const createSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(6, "Phone number is required"),
  password: z.string().min(6, "Temporary password must be at least 6 characters"),
});
type CreateValues = z.infer<typeof createSchema>;

const editSchema = z.object({
  name: z.string().min(2, "Full name is required"),
  phone: z.string().min(6, "Phone number is required"),
});
type EditValues = z.infer<typeof editSchema>;

export default function AdminOperatorsPage() {
  const [data, setData] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Operator | null>(null);
  const [deleting, setDeleting] = useState<Operator | null>(null);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState<Operator | null>(null);

  const createForm = useForm<CreateValues>({ resolver: zodResolver(createSchema) });
  const editForm = useForm<EditValues>({ resolver: zodResolver(editSchema) });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setData((await apiFetch<Operator[]>("/users/admin/operators")).data || []); }
    catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const onCreate = async (v: CreateValues) => {
    setError(""); setNotice("");
    try {
      await apiFetch("/users/admin/operators", { method: "POST", body: JSON.stringify(v) });
      setNotice(`Operator account created for ${v.email}. Share the temporary password with them securely — they can update their profile after signing in.`);
      createForm.reset();
      setShowForm(false);
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const openEdit = (op: Operator) => {
    setEditing(op);
    editForm.reset({ name: op.name || "", phone: op.phone || "" });
  };
  const onEdit = async (v: EditValues) => {
    if (!editing) return;
    setError(""); setNotice("");
    try {
      await apiFetch(`/users/admin/operators/${editing.id}`, { method: "PATCH", body: JSON.stringify(v) });
      setNotice("Operator updated.");
      setEditing(null);
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const toggleStatus = async (op: Operator) => {
    setError(""); setNotice("");
    try {
      await apiFetch(`/users/admin/operators/${op.id}`, { method: "PATCH", body: JSON.stringify({ status: op.status === "INACTIVE" ? "ACTIVE" : "INACTIVE" }) });
      setNotice(op.status === "INACTIVE" ? `${op.name || op.email} re-activated.` : `${op.name || op.email} deactivated — they can no longer sign in or be assigned new jobs.`);
      await load();
    } catch (e) { setError((e as Error).message); }
  };

  const doDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiFetch(`/users/admin/operators/${deleting.id}`, { method: "DELETE" });
      setNotice("Operator deleted.");
      setDeleting(null);
      await load();
    } catch (e) { setError((e as Error).message); setDeleting(null); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageTitle title="Operators" subtitle="Only you (the admin) can create operator accounts. Customers can never self-register as operators." action={<Button onClick={() => setShowForm((v) => !v)}><UserPlus className="size-4" /> Create operator</Button>} />
      {notice ? <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100" role="status">{notice}</p> : null}
      {error ? <div className="mb-4"><ErrorState message={error} onRetry={() => void load()} /></div> : null}

      <AnimatePresence>
        {showForm ? (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mb-6">
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-forest-950">Create operator account</h2>
                <button onClick={() => setShowForm(false)} className="rounded-lg p-1.5 hover:bg-forest-50" aria-label="Close form"><X className="size-5" /></button>
              </div>
              <form onSubmit={createForm.handleSubmit(onCreate)} className="grid gap-4 sm:grid-cols-2" noValidate>
                <Field label="Full name" error={createForm.formState.errors.name?.message}><Input id="op-name" {...createForm.register("name")} placeholder="Operator full name" /></Field>
                <Field label="Email address" error={createForm.formState.errors.email?.message}><Input id="op-email" type="email" {...createForm.register("email")} placeholder="operator@example.com" /></Field>
                <Field label="Phone number" error={createForm.formState.errors.phone?.message}><Input id="op-phone" type="tel" {...createForm.register("phone")} placeholder="+880 1XXX-XXXXXX" /></Field>
                <Field label="Temporary password" error={createForm.formState.errors.password?.message} hint="The operator uses this for their first login."><Input id="op-password" type="text" autoComplete="off" {...createForm.register("password")} placeholder="At least 6 characters" /></Field>
                <div className="flex gap-2 sm:col-span-2">
                  <Button type="submit" disabled={createForm.formState.isSubmitting}>{createForm.formState.isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Creating…</> : <><Plus className="size-4" /> Create operator</>}</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </form>
            </Card>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {loading ? <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
      : data.length === 0 ? (
        <EmptyState title="No operators yet" message="Create your first operator, then you can approve customer requests and assign them." action={<Button className="mt-2" onClick={() => setShowForm(true)}><UserPlus className="size-4" /> Create operator</Button>} />
      ) : (
        <>
          <TableWrap>
            <table className="w-full min-w-[820px]">
              <thead className="border-b border-border bg-forest-50/70"><tr><th className={thClass}>Operator</th><th className={thClass}>Phone</th><th className={thClass}>Assigned</th><th className={thClass}>Collected</th><th className={thClass}>Completed</th><th className={thClass}>Status</th><th className={thClass}><span className="sr-only">Actions</span></th></tr></thead>
              <tbody className="divide-y divide-border">
                {data.map((op) => (
                  <tr key={op.id} className="hover:bg-forest-50/60">
                    <td className={tdClass}>
                      <button className="flex items-center gap-3 text-left" onClick={() => setDetail(detail?.id === op.id ? null : op)}>
                        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-800 text-xs font-extrabold text-lime">{initials(op.name || op.email)}</span>
                        <span><strong className="font-display text-forest-950">{op.name || "—"}</strong><span className="block text-xs font-normal text-muted-foreground">{op.email}</span></span>
                      </button>
                    </td>
                    <td className={tdClass}>{op.phone || "—"}</td>
                    <td className={tdClass}>{op.assignedCount ?? 0}</td>
                    <td className={tdClass}>{op.collectedCount ?? 0}</td>
                    <td className={tdClass}>{op.completedCount ?? 0}</td>
                    <td className={tdClass}><StatusBadge value={op.status || "ACTIVE"} /></td>
                    <td className={tdClass}>
                      <div className="flex items-center justify-end gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => void toggleStatus(op)}>{op.status === "INACTIVE" ? "Activate" : "Deactivate"}</Button>
                        <Button size="sm" variant="outline" onClick={() => openEdit(op)}><Pencil className="size-3.5" /> Edit</Button>
                        <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => setDeleting(op)} aria-label={`Delete ${op.name || op.email}`}><Trash2 className="size-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>

          <AnimatePresence>
            {detail ? (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <Card className="mt-5 p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-lg font-bold text-forest-950">{detail.name || detail.email}</h2>
                      <p className="text-sm text-muted-foreground">{detail.email} · {detail.phone || "No phone"} · Joined {formatDate(detail.createdAt)}</p>
                    </div>
                    <Button size="sm" variant="outline" asChild><a href={`/admin/requests?search=`}>View requests</a></Button>
                  </div>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-4">
                    <div className="rounded-2xl bg-forest-50 p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Assigned jobs</p><p className="font-display text-xl font-extrabold text-forest-950">{detail.assignedCount ?? 0}</p></div>
                    <div className="rounded-2xl bg-forest-50 p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Collected</p><p className="font-display text-xl font-extrabold text-forest-950">{detail.collectedCount ?? 0}</p></div>
                    <div className="rounded-2xl bg-forest-50 p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Completed</p><p className="font-display text-xl font-extrabold text-forest-950">{detail.completedCount ?? 0}</p></div>
                    <div className="rounded-2xl bg-forest-50 p-4"><p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Account status</p><p className="mt-1"><StatusBadge value={detail.status || "ACTIVE"} /></p></div>
                  </div>
                </Card>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </>
      )}

      <AnimatePresence>
        {editing ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6">
            <div className="absolute inset-0 bg-forest-950/55" onClick={() => setEditing(null)} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} className="relative w-full max-w-md rounded-t-3xl bg-white p-6 shadow-lift sm:rounded-3xl" role="dialog" aria-modal="true" aria-label="Edit operator">
              <h2 className="font-display text-lg font-bold text-forest-950">Edit operator</h2>
              <p className="text-sm text-muted-foreground">{editing.email}</p>
              <form onSubmit={editForm.handleSubmit(onEdit)} className="mt-4 space-y-4" noValidate>
                <Field label="Full name" error={editForm.formState.errors.name?.message}><Input id="edit-name" {...editForm.register("name")} /></Field>
                <Field label="Phone number" error={editForm.formState.errors.phone?.message}><Input id="edit-phone" type="tel" {...editForm.register("phone")} /></Field>
                <div className="flex gap-2">
                  <Button type="submit" disabled={editForm.formState.isSubmitting}>{editForm.formState.isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : "Save changes"}</Button>
                  <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ConfirmDialog open={Boolean(deleting)} title="Delete this operator?" message={`"${deleting?.name || deleting?.email}" will be permanently deleted. Operators with collection records cannot be deleted — deactivate them instead (their history stays intact).`} confirmLabel="Delete operator" busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void doDelete()} />
    </div>
  );
}
