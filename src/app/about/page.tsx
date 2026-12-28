import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Leaf, Mail, MapPin, Phone, Recycle, Scale, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/common/shared";
import { SmartImage } from "@/components/common/SmartImage";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "About Us", description: "EcoCycle is a smart waste collection and recycling platform for homes and businesses." };

export default function AboutPage() {
  return (
    <div>
      <section className="bg-forest-950 py-16 text-white lg:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-lime ring-1 ring-white/15"><Leaf className="size-3.5" /> About EcoCycle</p>
          <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">Cleaner streets start with honest waste collection.</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/70">
            EcoCycle connects households and businesses with trained collection operators. Sorted waste is weighed at your door, priced transparently per kilogram, and tracked until it reaches a recycling centre.
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] shadow-lift">
            <div className="relative aspect-[4/3]"><SmartImage src="/images/hero.svg" alt="EcoCycle waste collection illustration" sizes="(max-width: 1024px) 100vw, 560px" /></div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-forest-950">Why we built it</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            In most grows, mixed waste is collected but rarely accounted for: nobody knows what was picked up, what it cost, or where it ended up. EcoCycle fixes that with a simple chain of records — a request number for every job, a saved price for every kilogram, an actual weight recorded by the operator, a gateway-verified payment, and a recycling record for every category.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Customers can cancel before collection starts, admins approve and assign every job, and operators only ever see requests assigned to them. The result is a service that is convenient for residents and accountable for everyone.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: <Scale className="size-5" />, t: "Weighed fairly" },
              { icon: <ShieldCheck className="size-5" />, t: "Verified payments" },
              { icon: <Recycle className="size-5" />, t: "Tracked recycling" },
            ].map((v) => (
              <div key={v.t} className="flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 shadow-card ring-1 ring-border">
                <span className="text-forest-700">{v.icon}</span><span className="text-sm font-bold text-forest-950">{v.t}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <Reveal><h2 className="text-center font-display text-3xl font-extrabold tracking-tight text-forest-950">How we work, in four promises</h2></Reveal>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["1. Sorted at your door", "You book by category and estimated weight. The operator confirms actual weights with you present."],
              ["2. Priced by the kilogram", "The admin-defined price per kg is saved on your request. The final fee is computed on the server — never typed in by hand."],
              ["3. Paid through a gateway", "Checkout runs through Stripe; success is verified server-side before your request becomes PAID."],
              ["4. Recycled with proof", "Operators record recyclable vs non-recyclable weights per category and choose the recycling centre. You see the summary."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <Card className="h-full p-6">
                  <h3 className="font-display text-base font-bold text-forest-950">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-forest-950">Talk to us</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Questions about a pickup, a category, or business collection? Reach out — a human replies.</p>
            <ul className="mt-6 space-y-3 text-sm font-medium text-forest-950">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-leaf" /> House 12, Road 5, Mirpur 10, Dhaka 1216</li>
              <li className="flex gap-3"><Mail className="mt-0.5 size-4 shrink-0 text-leaf" /> <a href="mailto:hello@ecocycle.local" className="underline-offset-2 hover:underline">hello@ecocycle.local</a></li>
              <li className="flex gap-3"><Phone className="mt-0.5 size-4 shrink-0 text-leaf" /> <a href="tel:+8801700000000" className="underline-offset-2 hover:underline">+880 1700-000000 (Sat–Thu, 9am–6pm)</a></li>
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-3xl bg-forest-950 p-7 text-white sm:p-9">
              <h3 className="font-display text-2xl font-bold">Book your first pickup today</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">Create a free customer account, pick your categories and a time slot, and track everything from one dashboard.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="accent"><Link href="/dashboard/request-pickup">Request a pickup <ArrowRight className="size-4" /></Link></Button>
                <Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10"><Link href="/services">Explore services</Link></Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
