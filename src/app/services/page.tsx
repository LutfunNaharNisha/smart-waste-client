"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, ClipboardList, Recycle, Truck } from "lucide-react";
import { publicFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { CategoryCard } from "@/components/home/CategoryCard";
import { ErrorState, LoadingGrid, Reveal } from "@/components/common/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const CORE = [
  { icon: <Truck className="size-6" />, title: "Doorstep collection", text: "Scheduled pickups for sorted household and business waste, weighed category-by-category at your door." },
  { icon: <ClipboardList className="size-6" />, title: "Request tracking", text: "Every job carries a request number and moves through REQUESTED → APPROVED → SCHEDULED → COLLECTED → PAID → COMPLETED." },
  { icon: <CalendarClock className="size-6" />, title: "Flexible time slots", text: "Choose a preferred date and time window while booking; the operator confirms the final schedule with you." },
  { icon: <Recycle className="size-6" />, title: "Certified recycling partners", text: "Recyclable material is recorded per category and routed to active recycling centres — the summary shows in your account." },
];

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState(false);
  const load = async () => {
    setError(false);
    const d = await publicFetch<Category[]>("/categories");
    if (d) setCategories(d);
    else { setError(true); setCategories([]); }
  };
  useEffect(() => { void load(); }, []);

  return (
    <div>
      <section className="bg-forest-950 py-14 text-white lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-lime ring-1 ring-white/15"><BadgeCheck className="size-3.5" /> Our services</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Collection services, priced per kilogram</h1>
          <p className="mt-3 max-w-2xl text-white/70">There is no separate service catalogue to manage — the services below are the live waste categories managed by our team. Pick one and book a pickup in minutes.</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CORE.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <Card className="h-full p-6">
                <span className="grid size-12 place-items-center rounded-2xl bg-forest-800 text-lime">{s.icon}</span>
                <h2 className="mt-4 font-display text-base font-bold text-forest-950">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </Card>
            </Reveal>
          ))}
        </div>

        <Reveal><h2 className="mt-16 font-display text-3xl font-extrabold tracking-tight text-forest-950">Available collection services</h2></Reveal>
        <p className="mt-2 text-sm text-muted-foreground">Fetched live from the EcoCycle catalogue. Inactive categories never appear here.</p>
        <div className="mt-7">
          {categories === null ? <LoadingGrid count={6} /> : error ? (
            <ErrorState message="We could not load services right now. Please confirm the EcoCycle backend is running, then try again." onRetry={() => void load()} />
          ) : categories.length === 0 ? (
            <Card className="p-8 text-center text-sm text-muted-foreground">No services are active right now. Please check back soon.</Card>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((c, i) => <CategoryCard key={c._id} category={c} index={i} />)}
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-3xl bg-lime px-7 py-7 text-forest-950 sm:flex-row sm:px-9">
          <p className="font-display text-xl font-extrabold sm:text-2xl">Not sure what your waste counts as?</p>
          <p className="max-w-md text-center text-sm font-medium sm:text-left">Ask Eco, the assistant in the corner — or browse the full category guide.</p>
          <Button asChild size="lg" className="shrink-0"><Link href="/waste-categories">Browse categories <ArrowRight className="size-4" /></Link></Button>
        </div>
      </section>
    </div>
  );
}
