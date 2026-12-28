"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { publicFetch } from "@/lib/api";
import type { Category } from "@/lib/types";
import { Logo } from "@/components/common/Logo";

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    let alive = true;
    void publicFetch<Category[]>("/categories").then((d) => { if (alive && d) setCategories(d); });
    return () => { alive = false; };
  }, []);

  return (
    <footer className="bg-forest-950 text-white">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo dark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            Doorstep waste collection and honest recycling for homes and businesses — booked in minutes, weighed at your door, and tracked from pickup to recycled.
          </p>
          <div className="mt-5 flex gap-2.5">
            {[
              { label: "Facebook", icon: <Facebook className="size-4" /> },
              { label: "Instagram", icon: <Instagram className="size-4" /> },
              { label: "LinkedIn", icon: <Linkedin className="size-4" /> },
              { label: "X", icon: <XIcon className="size-3.5" /> },
            ].map((s) => (
              <a key={s.label} href="#" aria-label={`EcoCycle on ${s.label}`} className="grid size-9 place-items-center rounded-full bg-white/10 text-white/85 transition hover:bg-lime hover:text-forest-950">{s.icon}</a>
            ))}
          </div>
        </div>

        <nav aria-label="Quick links">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-lime">Quick links</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/70">
            <li><Link className="hover:text-white" href="/">Home</Link></li>
            <li><Link className="hover:text-white" href="/about">About Us</Link></li>
            <li><Link className="hover:text-white" href="/services">Services</Link></li>
            <li><Link className="hover:text-white" href="/waste-categories">Waste Categories</Link></li>
            <li><Link className="hover:text-white" href="/dashboard/request-pickup">Request a Pickup</Link></li>
            <li><Link className="hover:text-white" href="/login">Login</Link></li>
          </ul>
        </nav>

        <nav aria-label="Waste categories">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-lime">Waste categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-white/70">
            {categories.length === 0 ? <li className="text-white/50">Loading categories…</li> : categories.slice(0, 6).map((c) => (
              <li key={c._id}><Link className="hover:text-white" href="/waste-categories">{c.name}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-lime">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/70">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-lime" /><span>House 12, Road 5, Mirpur 10,<br />Dhaka 1216, Bangladesh</span></li>
            <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-lime" /><a className="hover:text-white" href="mailto:hello@ecocycle.local">hello@ecocycle.local</a></li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-lime" /><a className="hover:text-white" href="tel:+8801700000000">+880 1700-000000</a></li>
          </ul>
          <div className="mt-5 flex gap-4 text-sm font-semibold text-white/70">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-white/50 sm:px-6">
          <p>© {new Date().getFullYear()} EcoCycle Smart Waste &amp; Recycling. All rights reserved.</p>
          <p>Cleaner streets, honestly recycled.</p>
        </div>
      </div>
    </footer>
  );
}
