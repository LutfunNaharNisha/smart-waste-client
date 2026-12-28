"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Leaf, SendHorizonal, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Msg { role: "user" | "assistant"; text: string }

const SUGGESTIONS = ["How is plastic recycled?", "How do I book a pickup?", "What waste do you accept?", "Tips to reduce waste"];

export function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi, I'm Eco — your recycling guide. Ask me about waste categories, how materials are recycled, or booking a pickup." },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open, sending]);

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || sending) return;
    const history = messages.slice(-8);
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setSending(true);
    try {
      const res = await apiFetch<{ reply: string }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: text, history: history.map((h) => ({ role: h.role, text: h.text })) }),
      }, true);
      setMessages((m) => [...m, { role: "assistant", text: res.data?.reply || "I could not answer that just now. Please try again." }]);
    } catch {
      try {
        // Chat should still work for anonymous visitors if the session bridge is unavailable.
        const res = await apiFetch<{ reply: string }>("/ai/chat", {
          method: "POST",
          body: JSON.stringify({ message: text, history: [] }),
        }, false);
        setMessages((m) => [...m, { role: "assistant", text: res.data?.reply || "I could not answer that just now. Please try again." }]);
      } catch {
        setMessages((m) => [...m, { role: "assistant", text: "Sorry — the assistant is unreachable right now. Please check your connection and try again, or browse Waste Categories." }]);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-[70] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open ? (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="flex h-[min(560px,calc(100dvh-120px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-lift"
            aria-label="EcoCycle AI assistant"
          >
            <div className="flex items-center gap-3 bg-forest-900 px-4 py-3.5 text-white">
              <span className="grid size-9 place-items-center rounded-full bg-lime text-forest-950"><Leaf className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-tight">Eco — Recycling Assistant</p>
                <p className="text-[11px] text-white/60">Waste categories, recycling &amp; how EcoCycle works</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10" aria-label="Close assistant"><X className="size-5" /></button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-paper px-3.5 py-4" aria-live="polite">
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm",
                    m.role === "user" ? "rounded-br-md bg-forest-800 text-white" : "rounded-bl-md bg-white text-forest-950 ring-1 ring-border"
                  )}>
                    {m.text}
                  </div>
                </motion.div>
              ))}
              {sending ? (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-border" aria-label="Eco is typing">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="size-1.5 rounded-full bg-leaf" animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </div>
                </div>
              ) : null}
              {messages.length <= 1 && !sending ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => void send(s)} className="rounded-full border border-forest-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-forest-900 transition hover:bg-forest-50">{s}</button>
                  ))}
                </div>
              ) : null}
            </div>

            <form
              className="flex items-center gap-2 border-t border-border bg-white p-3"
              onSubmit={(e) => { e.preventDefault(); void send(); }}
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about recycling…"
                className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-paper px-3.5 text-sm outline-none transition focus:ring-2 focus:ring-ring"
                aria-label="Message Eco"
                maxLength={2000}
              />
              <Button type="submit" size="icon" disabled={sending || !input.trim()} aria-label="Send message"><SendHorizonal className="size-4" /></Button>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>

      <motion.button
        layout
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full bg-forest-800 py-3 pl-4 pr-5 text-sm font-bold text-white shadow-lift transition hover:bg-forest-700"
        whileTap={{ scale: 0.96 }}
        aria-expanded={open}
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
      >
        {open ? <X className="size-5" /> : <Leaf className="size-5 text-lime" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask Eco"}</span>
      </motion.button>
    </div>
  );
}
