"use client";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { publicFetch } from "@/lib/api";
import { publicFetchAuth, signIn, signUp } from "@/lib/auth-client-actions";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { AlertTriangle, Loader2, Lock, Mail, Phone, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const schema = z
	.object({
		name: z.string().min(2, "Full name is required"),
		email: z.string().email("Enter a valid email address"),
		phone: z.string().min(6, "Phone number is required"),
		password: z.string().min(6, "Password must be at least 6 characters"),
		confirm: z.string().min(6, "Please confirm your password"),
	})
	.refine((v) => v.password === v.confirm, {
		message: "Passwords do not match",
		path: ["confirm"],
	});
type Values = z.infer<typeof schema>;

function RegisterInner() {
	const router = useRouter();
	const [formError, setFormError] = useState("");
	const [success, setSuccess] = useState(false);
	const [googleEnabled, setGoogleEnabled] = useState(false);
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<Values>({ resolver: zodResolver(schema) });

	useEffect(() => {
		void publicFetch<{ googleEnabled: boolean }>("/setup/status").then(
			(d) => setGoogleEnabled(Boolean(d?.googleEnabled)),
		);
	}, []);

	const onSubmit = async (v: Values) => {
		setFormError("");
		const res = await signUp.email({
			name: v.name.trim(),
			email: v.email.trim().toLowerCase(),
			password: v.password,
			phone: v.phone.trim(),
			callbackURL: `${window.location.origin}/auth-callback`,
		} as never);
		if (res.error) {
			const msg = res.error.message || "";
			setFormError(
				/exist|already|registered|duplicate/i.test(msg)
					? "An account with this email already exists. Try logging in instead."
					: msg || "Registration failed. Please try again.",
			);
			return;
		}
		// Ensure a session exists in direct sign-up flows; if email verification blocked sign-in, tell the user.
		const sessionRes = await publicFetchAuth();
		if (sessionRes) {
			router.push("/dashboard");
			router.refresh();
		} else {
			setSuccess(true);
		}
	};

	const google = async () => {
		setFormError("");
		await signIn.social({
			provider: "google",
			callbackURL: `${window.location.origin}/auth-callback`,
		});
	};

	return (
		<div className="flex min-h-screen items-center justify-center bg-forest-950 px-4 py-10">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.45 }}
				className="w-full max-w-md"
			>
				<div className="mb-6 flex justify-center">
					<Logo
						dark
						href="/"
					/>
				</div>
				<div className="rounded-3xl bg-white p-7 shadow-lift sm:p-8">
					<h1 className="font-display text-2xl font-extrabold text-forest-950">
						Create your account
					</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Register as a customer to book waste pickups and track
						recycling.
					</p>

					{formError ? (
						<div
							className="mt-4 flex gap-2.5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-800 ring-1 ring-red-100"
							role="alert"
						>
							<AlertTriangle className="mt-0.5 size-4 shrink-0" />{" "}
							<span>{formError}</span>
						</div>
					) : null}
					{success ? (
						<div
							className="mt-4 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 ring-1 ring-emerald-100"
							role="status"
						>
							Account created. You can now{" "}
							<Link
								href="/login"
								className="font-bold underline"
							>
								log in
							</Link>{" "}
							to your dashboard.
						</div>
					) : null}

					{googleEnabled ? (
						<>
							<Button
								type="button"
								variant="outline"
								className="mt-5 w-full"
								onClick={() => void google()}
							>
								<svg
									viewBox="0 0 24 24"
									className="size-4"
									aria-hidden="true"
								>
									<path
										fill="#4285F4"
										d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.64v3h3.87c2.26-2.09 3.57-5.16 3.57-8.83z"
									/>
									<path
										fill="#34A853"
										d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z"
									/>
									<path
										fill="#FBBC05"
										d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.1z"
									/>
									<path
										fill="#EA4335"
										d="M12 4.76c1.76 0 3.35.76 4.6 2.02l3.42-3.42A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.87 8.87 4.76 12 4.76z"
									/>
								</svg>
								Continue with Google
							</Button>
							<div className="my-5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
								<span className="h-px flex-1 bg-border" /> or
								with email{" "}
								<span className="h-px flex-1 bg-border" />
							</div>
						</>
					) : null}

					<form
						onSubmit={handleSubmit(onSubmit)}
						className="space-y-4"
						noValidate
					>
						<Field
							label="Full name"
							error={errors.name?.message}
						>
							<div className="relative">
								<User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="name"
									autoComplete="name"
									placeholder="Your full name"
									className="pl-10"
									{...register("name")}
								/>
							</div>
						</Field>
						<Field
							label="Email address"
							error={errors.email?.message}
						>
							<div className="relative">
								<Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="email"
									type="email"
									autoComplete="email"
									placeholder="you@example.com"
									className="pl-10"
									{...register("email")}
								/>
							</div>
						</Field>
						<Field
							label="Phone number"
							error={errors.phone?.message}
						>
							<div className="relative">
								<Phone className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									id="phone"
									type="tel"
									autoComplete="tel"
									placeholder="+880 1XXX-XXXXXX"
									className="pl-10"
									{...register("phone")}
								/>
							</div>
						</Field>
						<div className="grid gap-4 sm:grid-cols-2">
							<Field
								label="Password"
								error={errors.password?.message}
							>
								<div className="relative">
									<Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
									<Input
										id="password"
										type="password"
										autoComplete="new-password"
										placeholder="Min. 6 characters"
										className="pl-10"
										{...register("password")}
									/>
								</div>
							</Field>
							<Field
								label="Confirm password"
								error={errors.confirm?.message}
							>
								<div className="relative">
									<Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
									<Input
										id="confirm"
										type="password"
										autoComplete="new-password"
										placeholder="Repeat password"
										className="pl-10"
										{...register("confirm")}
									/>
								</div>
							</Field>
						</div>
						{/* <p className="rounded-2xl bg-forest-50 px-4 py-3 text-xs leading-relaxed text-forest-900">
              Public registration always creates a <strong>customer</strong> account. Operator accounts are created by the admin, and roles cannot be changed from this form.
            </p> */}
						<Button
							type="submit"
							size="lg"
							className="w-full"
							disabled={isSubmitting}
						>
							{isSubmitting ? (
								<>
									<Loader2 className="size-4 animate-spin" />{" "}
									Creating account…
								</>
							) : (
								"Register"
							)}
						</Button>
					</form>

					<p className="mt-5 text-center text-sm text-muted-foreground">
						Already have an account?{" "}
						<Link
							href="/login"
							className="font-bold text-forest-800 underline-offset-2 hover:underline"
						>
							Login
						</Link>
					</p>
				</div>
			</motion.div>
		</div>
	);
}

export default function RegisterPage() {
	return (
		<Suspense fallback={null}>
			<RegisterInner />
		</Suspense>
	);
}
