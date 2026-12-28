"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Loader2, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { apiFetch, uploadImage } from "@/lib/api";
import { sessionUser, useSession } from "@/lib/auth-client";
import type { UserProfile } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/badge";
import { ErrorState, PageTitle } from "@/components/common/shared";

const schema = z.object({
  name: z.string().min(2, "Full name is required"),
  phone: z.string().min(6, "Phone number is required"),
});
type Values = z.infer<typeof schema>;

export function ProfileView() {
  const { data } = useSession();
  const session = sessionUser(data);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState("");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<UserProfile>("/users/me");
      const p = res.data!;
      setProfile(p);
      setImageUrl(p.image || "");
      reset({ name: p.name || "", phone: p.phone || "" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onPickImage = async (file?: File | null) => {
    if (!file) return;
    setImageBusy(true);
    setImageError("");
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
      await apiFetch("/users/me", { method: "PATCH", body: JSON.stringify({ image: url }) });
      setMessage("Profile photo updated.");
      void load();
    } catch (e) {
      setImageError((e as Error).message);
    } finally {
      setImageBusy(false);
    }
  };

  const onSubmit = async (v: Values) => {
    setMessage("");
    setError("");
    try {
      const res = await apiFetch<UserProfile>("/users/me", { method: "PATCH", body: JSON.stringify({ name: v.name.trim(), phone: v.phone.trim(), image: imageUrl || undefined }) });
      if (res.data) { setProfile(res.data); reset({ name: res.data.name || v.name, phone: res.data.phone || v.phone }); }
      setMessage("Profile updated successfully.");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-9 w-56" /><Skeleton className="h-72 w-full" /></div>;

  return (
    <div>
      <PageTitle title="My profile" subtitle="Update the name and phone we use for collections and notifications. Email and role are fixed for security." />
      {error ? <div className="mb-4"><ErrorState message={error} onRetry={() => void load()} /></div> : null}
      {message ? <p className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 ring-1 ring-emerald-100" role="status">{message}</p> : null}

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="p-6 text-center">
          <div className="relative mx-auto size-24">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="Profile photo" className="size-24 rounded-full object-cover ring-4 ring-forest-50" onError={() => setImageUrl("")} />
            ) : (
              <span className="grid size-24 place-items-center rounded-full bg-forest-800 font-display text-2xl font-extrabold text-lime ring-4 ring-forest-50">{initials(profile?.name || session?.name || profile?.email)}</span>
            )}
            <label className="absolute bottom-0 right-0 grid size-8 cursor-pointer place-items-center rounded-full bg-lime text-forest-950 shadow-card transition hover:brightness-105" aria-label="Upload profile photo">
              <Camera className="size-4" />
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={imageBusy} onChange={(e) => void onPickImage(e.target.files?.[0])} />
            </label>
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-forest-950">{profile?.name || session?.name || "EcoCycle user"}</h2>
          <p className="text-sm text-muted-foreground">{profile?.email || session?.email}</p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <StatusBadge value={profile?.role || session?.role} />
            <StatusBadge value={profile?.status || "ACTIVE"} />
          </div>
          {profile?.createdAt ? <p className="mt-4 text-xs text-muted-foreground">Member since {formatDate(profile.createdAt)}</p> : null}
          {imageBusy ? <p className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-forest-800"><Loader2 className="size-3.5 animate-spin" /> Uploading photo…</p> : null}
          {imageError ? <p className="mt-3 text-xs font-medium text-red-700">{imageError}</p> : null}
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-forest-50 px-4 py-3 text-left text-xs leading-relaxed text-forest-900">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-leaf" />
            Your role is assigned by EcoCycle and cannot be changed here.
          </p>
        </Card>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <Field label="Full name" error={errors.name?.message}>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="name" className="pl-10" {...register("name")} />
              </div>
            </Field>
            <Field label="Email address" hint="Email cannot be changed from here.">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={profile?.email || session?.email || ""} disabled className="pl-10 bg-forest-50/60" aria-readonly="true" />
              </div>
            </Field>
            <Field label="Phone number" error={errors.phone?.message}>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="phone" type="tel" className="pl-10" {...register("phone")} />
              </div>
            </Field>
            <Field label="Profile photo URL (optional)" hint="Upload with the camera button — or paste an image URL.">
              <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…" />
            </Field>
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Saving…</> : "Save changes"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
