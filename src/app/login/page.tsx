"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { AlertTriangle, Loader2, Lock, Mail } from "lucide-react";
import { signIn, authClient, sessionUser } from "@/lib/auth-client";
import { publicFetch } from "@/lib/api";
import { dashboardPathForRole } from "@/lib/types";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type Values = z.infer<typeof schema>;

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "";
  const [formError, setFormError] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    void publicFetch<{ googleEnabled: boolean }>("/setup/status").then((d) => setGoogleEnabled(Boolean(d?.googleEnabled)));
  }, []);

  useEffect(() => {
    if (params.get("error") === "account-inactive") setFormError("This account has been deactivated. Please contact EcoCycle support.");
  }, [params]);

  const roleDestination = async (fallbackNext: string) => {
    try {
      const res = await authClient.getSession();
      const u = sessionUser(res.data);
      const rolePath = dashboardPathForRole(u?.role);
      // Honour the intended page only if it belongs to the same role area.
      if (fallbackNext && (fallbackNext.startsWith(rolePath.split("/").slice(0, 2).join("/")) || rolePath === fallbackNext)) return fallbackNext;
      return rolePath;
    } catch {
      return "/dashboard";
    }
  };

  const onSubmit = async (v: Values) => {
    setFormError("");
    const res = await signIn.email({ email: v.email.trim().toLowerCase(), password: v.password });
    if (res.error) {
      setFormError(res.error.message || "Login failed. Check your email and password and try again.");
      return;
    }
    router.push(await roleDestination(next));
    router.refresh();
  };

  const google = async () => {
    setFormError("");
    await signIn.social({ provider: "google", callbackURL: `${window.location.origin}/auth-callback` });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-forest-950 px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo dark href="/" /></div>
        <div className="rounded-3xl bg-white p-7 shadow-lift sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-forest-950">Welcome back</h1>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to track pickups, payments and recycling.</p>

          {formError ? (
            <div className="mt-4 flex gap-2.5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-100" role="alert">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" /> <span>{formError}</span>
            </div>
          ) : null}

          {googleEnabled ? (
            <>
              <Button type="button" variant="outline" className="mt-5 w-full" onClick={() => void google()}>
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.64v3h3.87c2.26-2.09 3.57-5.16 3.57-8.83z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.1z"/><path fill="#EA4335" d="M12 4.76c1.76 0 3.35.76 4.6 2.02l3.42-3.42A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.87 8.87 4.76 12 4.76z"/></svg>
                Continue with Google
              </Button>
              <div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground"><span className="h-px flex-1 bg-border" /> or with email <span className="h-px flex-1 bg-border" /></div>
            </>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Field label="Email address" error={errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="pl-10" {...register("email")} />
              </div>
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password" type="password" autoComplete="current-password" placeholder="Your password" className="pl-10" {...register("password")} />
              </div>
            </Field>
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Signing in…</> : "Login"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            New to EcoCycle? <Link href="/register" className="font-bold text-forest-800 underline-offset-2 hover:underline">Create an account</Link>
          </p>
          <p className="mt-3 text-center text-xs text-muted-foreground">Demo accounts: customers register freely. Operator accounts are created by the admin; the first admin is set up by the platform owner.</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginInner /></Suspense>;
}
