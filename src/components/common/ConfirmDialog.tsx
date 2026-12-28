"use client";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  open, title, message, confirmLabel = "Yes, continue", busy, onCancel, onConfirm,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-forest-950/55 backdrop-blur-[2px]" onClick={busy ? undefined : onCancel} />
          <motion.div
            role="alertdialog" aria-modal="true" aria-label={title}
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-lift"
          >
            <h2 className="font-display text-lg font-bold text-forest-950">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="outline" onClick={onCancel} disabled={busy}>Keep it</Button>
              <Button variant="destructive" onClick={onConfirm} disabled={busy}>{busy ? "Working…" : confirmLabel}</Button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
