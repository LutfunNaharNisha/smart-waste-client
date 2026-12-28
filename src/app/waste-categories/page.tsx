"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { publicFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { CategoryCard } from "@/components/home/CategoryCard";
import { ErrorState, LoadingGrid } from "@/components/common/shared";
import { SmartImage } from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function CategoriesInner() {
  const params = useSearchParams();
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<Category | null>(null);
  const [search, setSearch] = useState("");

  const load = async () => {
    setError(false);
    const d = await publicFetch<Category[]>("/categories");
    if (d) {
      setCategories(d);
      const id = params.get("category");
      if (id) { const found = d.find((c) => c._id === id); if (found) setSelected(found); }
    } else { setError(true); setCategories([]); }
  };
  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const visible = (categories || []).filter((c) => !search || `${c.name} ${c.description} ${(c.examples || []).join(" ")}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <section className="bg-forest-950 py-14 text-white lg:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Waste categories</h1>
          <p className="mt-3 max-w-2xl text-white/70">Everything EcoCycle collects, with accepted examples and the current price per kilogram. Tap a category for details — then book a pickup with one or several categories in a single request.</p>
          <div className="mt-6 max-w-md">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories — try “glass”…" className="h-12 w-full rounded-2xl border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-lime" aria-label="Search waste categories" />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        {categories === null ? <LoadingGrid count={6} /> : error ? (
          <ErrorState message="We could not load waste categories right now. Please confirm the EcoCycle backend is running, then try again." onRetry={() => void load()} />
        ) : visible.length === 0 ? (
          <Card className="p-8 text-center text-sm text-muted-foreground">No categories match “{search}”. Try a different search.</Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((c, i) => <CategoryCard key={c._id} category={c} index={i} onLearnMore={setSelected} />)}
          </div>
        )}
      </section>

      <AnimatePresence>
        {selected ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[75] flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={selected.name}>
            <div className="absolute inset-0 bg-forest-950/60 backdrop-blur-[2px]" onClick={() => setSelected(null)} />
            <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ type: "spring", stiffness: 340, damping: 32 }} className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-lift sm:rounded-3xl">
              <div className="relative h-56">
                <SmartImage src={selected.image} alt={selected.name} sizes="(max-width: 768px) 100vw, 640px" />
                <button onClick={() => setSelected(null)} className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-forest-950/70 text-white backdrop-blur transition hover:bg-forest-950" aria-label="Close details"><X className="size-5" /></button>
              </div>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="font-display text-2xl font-extrabold text-forest-950">{selected.name}</h2>
                  <span className="rounded-full bg-forest-800 px-3.5 py-1.5 text-sm font-bold text-lime">{formatMoney(selected.pricePerKg)} / kg</span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{selected.description}</p>
                {selected.examples?.length ? (
                  <>
                    <h3 className="mt-6 text-sm font-bold text-forest-950">Examples we accept</h3>
                    <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {selected.examples.map((ex) => (
                        <li key={ex} className="flex items-center gap-2 rounded-xl bg-forest-50 px-3.5 py-2.5 text-sm font-medium text-forest-900"><Check className="size-4 shrink-0 text-leaf" /> {ex}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
                <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Prices are set by EcoCycle and saved onto your request at booking. The final fee uses the actual collected weight × this saved price.</p>
                <Button asChild size="lg" className="mt-6 w-full"><Link href={`/dashboard/request-pickup?category=${selected._id}`}>Request pickup for {selected.name} <ArrowRight className="size-4" /></Link></Button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function WasteCategoriesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-12 sm:px-6"><LoadingGrid count={6} /></div>}>
      <CategoriesInner />
    </Suspense>
  );
}
