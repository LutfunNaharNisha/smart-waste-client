import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ dark = false, href = "/" }: { dark?: boolean; href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="EcoCycle home">
      <span className="relative grid size-10 shrink-0 place-items-center rounded-2xl bg-forest-800 shadow-card transition group-hover:bg-forest-700">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/favicon.svg" alt="" className="size-6" />
      </span>
      <span className="leading-none">
        <span className={cn("block font-display text-[19px] font-extrabold tracking-tight", dark ? "text-white" : "text-forest-950")}>
          Eco<span className="text-leaf">Cycle</span>
        </span>
        <span className={cn("mt-0.5 block text-[10px] font-semibold", dark ? "text-white/60" : "text-muted-foreground")}>
          Smart Waste &amp; Recycling
        </span>
      </span>
    </Link>
  );
}
