"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, Building2, CalendarCheck2, ClipboardCheck, Coins, Globe2, Home as HomeIcon,
  Leaf, PackageCheck, Recycle, RefreshCcw, Scale, ShieldCheck, Sparkles, Truck, Wallet,
} from "lucide-react";
import { publicFetch } from "@/lib/api";
import { sessionUser, useSession } from "@/lib/auth-client";
import type { Category, ServiceArea } from "@/lib/types";
import { dashboardPathForRole } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { CategoryCard } from "@/components/home/CategoryCard";
import { ErrorState, LoadingGrid, Reveal } from "@/components/common/shared";
import { SmartImage } from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/select";
import { Card } from "@/components/ui/card";

const heroItem = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } },
};

const WHY = [
  { icon: <Scale className="size-6" />, title: "Weighed at your door", text: "The operator records the actual weight of every category at pickup — your final fee is calculated from that, never guessed." },
  { icon: <ShieldCheck className="size-6" />, title: "Paid only when verified", text: "You pay the final amount through a secure payment gateway after collection. No payment is marked paid without gateway verification." },
  { icon: <Recycle className="size-6" />, title: "Recycling you can see", text: "After payment, every kilogram is recorded as recyclable or non-recyclable and sent to a recycling centre — visible in your request timeline." },
  { icon: <Truck className="size-6" />, title: "On your schedule", text: "Pick a date and time slot that suits you. Track each request from REQUESTED to COMPLETED in your dashboard." },
];

const STEPS = [
  { icon: <ClipboardCheck className="size-6" />, title: "Submit a request", text: "Choose categories, estimated weights, area and a pickup time." },
  { icon: <BadgeCheck className="size-6" />, title: "Admin approves", text: "We review and assign a nearby operator to your job." },
  { icon: <Truck className="size-6" />, title: "Operator collects", text: "Your waste is weighed category-by-category at pickup." },
  { icon: <Wallet className="size-6" />, title: "You pay the final fee", text: "Actual weight × saved price per kg — pay securely online." },
  { icon: <RefreshCcw className="size-6" />, title: "Sorted & recycled", text: "Recyclables go to recycling centres; the record shows in your account." },
];

const MATERIALS: Record<string, { icon: React.ReactNode; blurb: string; steps: string[] }> = {
  Plastic: {
    icon: <PackageCheck className="size-6" />, blurb: "Bottles and containers become fibres, pipes and new packaging.",
    steps: ["Clean & dry sorting at pickup", "Shredded into uniform flakes", "Melted and pelletised", "Made into new plastic products"],
  },
  Paper: {
    icon: <ClipboardCheck className="size-6" />, blurb: "Old newspapers and cartons get a second life as fresh paper goods.",
    steps: ["Kept dry during collection", "Pulped with water", "Ink and staples removed", "Pressed into recycled paper"],
  },
  Glass: {
    icon: <Sparkles className="size-6" />, blurb: "Glass can be melted and remade forever without losing quality.",
    steps: ["Rinsed jars & bottles collected", "Crushed into glass cullet", "Melted at high temperature", "Blown into new bottles & jars"],
  },
  Metal: {
    icon: <Coins className="size-6" />, blurb: "Recycling aluminium saves roughly 95% of the energy of making it new.",
    steps: ["Cans & scrap separated", "Shredded and cleaned", "Melted in a furnace", "Cast into new metal products"],
  },
};

export default function HomePage() {
  const { data: session } = useSession();
  const user = sessionUser(session);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [areas, setAreas] = useState<ServiceArea[] | null>(null);
  const [catError, setCatError] = useState(false);
  const [material, setMaterial] = useState<keyof typeof MATERIALS>("Plastic");
  const [calcCategoryId, setCalcCategoryId] = useState("");
  const [calcWeight, setCalcWeight] = useState(10);

  const load = useCallback(async () => {
    setCatError(false);
    const [cats, ars] = await Promise.all([publicFetch<Category[]>("/categories"), publicFetch<ServiceArea[]>("/areas")]);
    if (cats) { setCategories(cats); setCalcCategoryId((cur) => cur || cats[0]?._id || ""); }
    else { setCatError(true); setCategories([]); }
    if (ars) setAreas(ars);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const calcCategory = useMemo(() => categories?.find((c) => c._id === calcCategoryId), [categories, calcCategoryId]);
  const pickupHref = user ? (user.role === "CUSTOMER" ? "/dashboard/request-pickup" : dashboardPathForRole(user.role)) : "/register";

  return (
    <div>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-forest-950 text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 size-[420px] rounded-full bg-lime/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-40 bottom-0 size-[380px] rounded-full bg-leaf/20 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pb-24 lg:pt-20">
          <motion.div variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }} initial="hidden" animate="show">
            <motion.p variants={heroItem} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-lime ring-1 ring-white/15">
              <Leaf className="size-3.5" /> Doorstep collection · Honest recycling
            </motion.p>
            <motion.h1 variants={heroItem} className="mt-5 font-display text-[40px] font-extrabold leading-[1.04] tracking-tight text-balance sm:text-6xl">
              Your waste, collected and honestly recycled.
            </motion.h1>
            <motion.p variants={heroItem} className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              Book a pickup in minutes, watch trained operators weigh every category at your door, pay the verified final fee, and see exactly how much of your waste was recycled.
            </motion.p>
            <motion.div variants={heroItem} className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="accent"><Link href={pickupHref}>Request Waste Pickup <ArrowRight className="size-4" /></Link></Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10"><Link href="/services">Explore Services</Link></Button>
            </motion.div>
            <motion.dl variants={heroItem} className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[
                { k: categories ? `${categories.length}` : "–", v: "Waste categories" },
                { k: areas ? `${areas.length}` : "–", v: "Service areas" },
                { k: "100%", v: "Weight-verified fees" },
              ].map((s) => (
                <div key={s.v} className="border-l-2 border-lime/60 pl-3">
                  <dt className="sr-only">{s.v}</dt>
                  <dd className="font-display text-2xl font-extrabold">{s.k}</dd>
                  <dd className="mt-0.5 text-[11px] font-semibold text-white/55">{s.v}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }} className="relative">
            <div className="relative overflow-hidden rounded-[2rem] rounded-tl-[8rem] shadow-lift ring-1 ring-white/20">
              <div className="relative aspect-[4/3]">
                <SmartImage src="/images/hero.svg" alt="EcoCycle collection truck illustration" sizes="(max-width: 1024px) 100vw, 560px" />
              </div>
            </div>
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-forest-950 shadow-lift">
              <span className="grid size-10 place-items-center rounded-xl bg-leaf-soft text-forest-700"><Scale className="size-5" /></span>
              <span>
                <span className="block text-xs font-bold">Weighed at pickup</span>
                <span className="block text-[11px] text-muted-foreground">Final fee = actual kg × price per kg</span>
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Dynamic categories ───────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20" aria-labelledby="categories-heading">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="categories-heading" className="font-display text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">Waste categories we collect</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Live from our catalogue — prices per kilogram are set by the EcoCycle team and saved onto your request when you book.</p>
            </div>
            <Button asChild variant="outline"><Link href="/waste-categories">View all categories <ArrowRight className="size-4" /></Link></Button>
          </div>
        </Reveal>
        <div className="mt-8">
          {categories === null ? <LoadingGrid count={6} /> : catError ? (
            <ErrorState message="We could not load waste categories right now. The catalogue is served by the EcoCycle backend — please make sure it is running, then try again." onRetry={() => void load()} />
          ) : categories.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">No active waste categories yet. Please check back shortly.</Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 6).map((c, i) => <CategoryCard key={c._id} category={c} index={i} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Why choose us ────────────────────────────────────────────────── */}
      <section className="bg-white py-16 lg:py-20" aria-labelledby="why-heading">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <Reveal>
            <h2 id="why-heading" className="text-center font-display text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">Why households choose EcoCycle</h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm leading-relaxed text-muted-foreground">No mystery fees and no waste that vanishes into a black box. Every step is recorded against your request number.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06}>
                <Card className="h-full p-6 transition hover:-translate-y-1 hover:shadow-lift">
                  <span className="grid size-12 place-items-center rounded-2xl bg-forest-800 text-lime">{w.icon}</span>
                  <h3 className="mt-4 font-display text-base font-bold text-forest-950">{w.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{w.text}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20" aria-labelledby="how-heading">
        <Reveal>
          <h2 id="how-heading" className="text-center font-display text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">How collection works</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted-foreground">Five transparent steps from your front door to a recycling centre.</p>
        </Reveal>
        <div className="relative mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
          <div className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-forest-200 lg:block" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="relative flex flex-col items-center px-2 text-center">
                <span className="relative z-10 grid size-14 place-items-center rounded-2xl bg-forest-800 text-lime shadow-card">{s.icon}</span>
                <span className="mt-3 text-[11px] font-extrabold tracking-widest text-leaf">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-1 font-display text-[15px] font-bold text-forest-950">{s.title}</h3>
                <p className="mt-1.5 max-w-[210px] text-[13px] leading-relaxed text-muted-foreground">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Recycling awareness ──────────────────────────────────────────── */}
      <section className="bg-forest-900 py-16 text-white lg:py-20" aria-labelledby="awareness-heading">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-lime ring-1 ring-white/15"><Globe2 className="size-3.5" /> Recycling awareness</p>
            <h2 id="awareness-heading" className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">One sorted bag can become ten new products.</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              When waste is mixed, almost everything ends up in a landfill. When it is sorted clean and dry, plastic becomes fibre, paper becomes paper again, and glass and metal loop forever. Tap a material to see its journey.
            </p>
            <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Recycling materials">
              {(Object.keys(MATERIALS) as (keyof typeof MATERIALS)[]).map((m) => (
                <button key={m} role="tab" aria-selected={material === m} onClick={() => setMaterial(m)} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${material === m ? "bg-lime text-forest-950" : "bg-white/10 text-white hover:bg-white/20"}`}>
                  {MATERIALS[m].icon} {m}
                </button>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <motion.div key={material} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 sm:p-8">
              <p className="font-display text-xl font-bold">{MATERIALS[material].blurb}</p>
              <ol className="mt-6 space-y-4">
                {MATERIALS[material].steps.map((step, i) => (
                  <li key={step} className="flex items-center gap-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime font-display text-sm font-extrabold text-forest-950">{i + 1}</span>
                    <span className="text-sm font-medium text-white/85">{step}</span>
                    {i < MATERIALS[material].steps.length - 1 ? <ArrowRight className="ml-auto hidden size-4 shrink-0 text-white/30 sm:block" /> : null}
                  </li>
                ))}
              </ol>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {/* ── Additional section 1: transparent fee estimator ───────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-20" aria-labelledby="estimator-heading">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
          <Reveal>
            <h2 id="estimator-heading" className="font-display text-3xl font-extrabold tracking-tight text-forest-950 sm:text-4xl">Know your fee before we arrive</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Booking uses an estimated fee for planning. After collection, the operator weighs each category and your final fee is recalculated on the server from the actual weight × the price saved at booking. Try the estimator with live catalogue prices:
            </p>
            <ul className="mt-5 space-y-2.5 text-sm font-medium text-forest-950">
              <li className="flex gap-2.5"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-leaf" /> No operator can change unit prices or invent a final amount.</li>
              <li className="flex gap-2.5"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-leaf" /> Payment is only marked paid after secure gateway verification.</li>
              <li className="flex gap-2.5"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-leaf" /> Every amount stays visible on your request and payment history.</li>
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <Card className="p-6 sm:p-7">
              <label htmlFor="calc-cat" className="text-sm font-semibold text-forest-950">Waste category</label>
              <Dropdown
                id="calc-cat"
                className="mt-2"
                ariaLabel="Waste category"
                value={calcCategoryId}
                onChange={setCalcCategoryId}
                disabled={!categories?.length}
                placeholder={categories ? "Select a category" : "Loading categories…"}
                options={(categories || []).map((c) => ({ value: c._id, label: `${c.name} — ${formatMoney(c.pricePerKg)}/kg` }))}
              />
              <label htmlFor="calc-weight" className="mt-5 flex items-center justify-between text-sm font-semibold text-forest-950">
                Estimated weight <span className="rounded-full bg-forest-50 px-3 py-1 font-display text-sm font-extrabold text-forest-800">{calcWeight} kg</span>
              </label>
              <input id="calc-weight" type="range" min={1} max={100} value={calcWeight} onChange={(e) => setCalcWeight(Number(e.target.value))} className="mt-3 w-full accent-[#16a34a]" />
              <div className="mt-5 flex items-end justify-between rounded-2xl bg-forest-950 px-5 py-4 text-white">
                <span className="text-sm font-semibold text-white/70">Estimated fee</span>
                <span className="font-display text-3xl font-extrabold text-lime">{calcCategory ? formatMoney(calcCategory.pricePerKg * calcWeight) : "—"}</span>
              </div>
              <Button asChild className="mt-4 w-full"><Link href={pickupHref}><CalendarCheck2 className="size-4" /> Book this pickup</Link></Button>
              <p className="mt-2 text-center text-[11px] text-muted-foreground">Final fee is confirmed after weighing at your door.</p>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* ── Additional section 2: for homes & businesses ──────────────────── */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6" aria-labelledby="audiences-heading">
        <Reveal>
          <h2 id="audiences-heading" className="text-center font-display text-3xl font-extrabold tracking-tight text-forest-950">Built for homes and businesses alike</h2>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="group relative h-full overflow-hidden rounded-3xl bg-forest-800 p-7 text-white sm:p-9">
              <HomeIcon className="size-9 text-lime" />
              <h3 className="mt-4 font-display text-2xl font-bold">For households</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">Weekly sorted-bag pickups for families and apartments. Sort plastic, paper, glass and metal into separate bags — we do the rest, and your dashboard shows the recycling result.</p>
              <Button asChild variant="accent" className="mt-6"><Link href={pickupHref}>Start a household request</Link></Button>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="group relative h-full overflow-hidden rounded-3xl bg-white p-7 shadow-card ring-1 ring-border sm:p-9">
              <Building2 className="size-9 text-forest-700" />
              <h3 className="mt-4 font-display text-2xl font-bold text-forest-950">For shops &amp; offices</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">Cardboard, packaging and e-waste collections with a paper trail for your records. Request, approve, collect, pay — every step carries a request number your manager can audit.</p>
              <Button asChild variant="outline" className="mt-6"><Link href="/services">See business services</Link></Button>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.12}>
          <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-3xl bg-lime px-7 py-7 text-forest-950 sm:flex-row sm:px-9">
            <p className="font-display text-xl font-extrabold sm:text-2xl">Ready to clear the clutter — responsibly?</p>
            <Button asChild size="lg" className="shrink-0"><Link href={pickupHref}>Request a pickup <ArrowRight className="size-4" /></Link></Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
