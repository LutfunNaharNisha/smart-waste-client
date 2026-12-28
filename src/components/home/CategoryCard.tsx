"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Scale } from "lucide-react";
import type { Category } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { SmartImage } from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";

export function CategoryCard({ category, index = 0, onLearnMore }: { category: Category; index?: number; onLearnMore?: (c: Category) => void }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.35), ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative h-48 shrink-0 overflow-hidden">
        <SmartImage src={category.image} alt={category.name} className="object-cover transition duration-500 group-hover:scale-[1.04]" sizes="(max-width: 768px) 100vw, 360px" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-forest-950/80 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
          <Scale className="size-3 text-lime" /> {formatMoney(category.pricePerKg)} / kg
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold text-forest-950">{category.name}</h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
        <div className="mt-4 flex items-center gap-2">
          {onLearnMore ? (
            <Button size="sm" variant="outline" className="flex-1" onClick={() => onLearnMore(category)}>Learn more</Button>
          ) : (
            <Button asChild size="sm" variant="outline" className="flex-1"><Link href={`/waste-categories?category=${category._id}`}>Learn more</Link></Button>
          )}
          <Button asChild size="sm" className="flex-1"><Link href={`/dashboard/request-pickup?category=${category._id}`}>Request pickup <ArrowRight className="size-4" /></Link></Button>
        </div>
      </div>
    </motion.article>
  );
}
