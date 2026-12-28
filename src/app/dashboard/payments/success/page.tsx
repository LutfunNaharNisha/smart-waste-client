"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { formatMoney } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * Return page only. Payment is confirmed by asking the server to verify the
 * Stripe session — the URL parameters here are never trusted on their own.
 */
function SuccessInner() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const requestId = params.get("requestId") || "";
  const [state, setState] = useState<"verifying" | "paid" | "pending" | "error">("verifying");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!sessionId) { if (!cancelled) { setState("error"); setMessage("Missing checkout session. Please check Payment History — if money was deducted, the verified result will appear there shortly."); } return; }
      for (let attempt = 0; attempt < 4 && !cancelled; attempt++) {
        try {
          const res = await apiFetch<{ payment: Payment; verified?: boolean; alreadyVerified?: boolean; message?: string }>("/payments/verify", {
            method: "POST", body: JSON.stringify({ sessionId }),
          });
          if (cancelled) return;
          setPayment(res.data?.payment || null);
          if (res.data?.payment?.status === "PAID" || res.data?.verified || res.data?.alreadyVerified) { setState("paid"); return; }
          setMessage(res.data?.message || "Payment is being confirmed by the gateway. Please check Payment History in a moment.");
          setState("pending");
          if (attempt < 3) await new Promise((r) => setTimeout(r, 2500));
        } catch (e) {
          if (cancelled) return;
          setState("error");
          setMessage((e as Error).message);
          return;
        }
      }
    };
    void run();
    return () => { cancelled = true; };
  }, [sessionId]);

  return (
    <div className="mx-auto max-w-lg py-8">
      <Card className="p-8 text-center">
        {state === "verifying" ? (
          <>
            <Loader2 className="mx-auto size-12 animate-spin text-leaf" />
            <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-950">Verifying your payment…</h1>
            <p className="mt-2 text-sm text-muted-foreground">We are confirming the transaction directly with the payment gateway. Please keep this tab open.</p>
          </>
        ) : state === "paid" ? (
          <>
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100"><CheckCircle2 className="size-9" /></span>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-950">Payment successful</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {payment?.amount ? <><strong className="text-forest-950">{formatMoney(payment.amount)}</strong> for request <strong className="text-forest-950">{payment.requestNumber}</strong> was verified. </> : null}
              Your operator can now record the recycling for this collection.
            </p>
            {payment?.transactionId ? <p className="mt-3 break-all rounded-2xl bg-forest-50 px-4 py-2.5 font-mono text-[11px] text-forest-900">Transaction: {payment.transactionId}</p> : null}
          </>
        ) : state === "pending" ? (
          <>
            <Loader2 className="mx-auto size-12 text-amber-600" />
            <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-950">Payment processing</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
          </>
        ) : (
          <>
            <h1 className="font-display text-2xl font-extrabold text-forest-950">We could not verify yet</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
          </>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {requestId ? <Button asChild><Link href={`/dashboard/requests/${requestId}`}>View request</Link></Button> : null}
          <Button asChild variant="outline"><Link href="/dashboard/payments">Payment history</Link></Button>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense fallback={null}><SuccessInner /></Suspense>;
}
