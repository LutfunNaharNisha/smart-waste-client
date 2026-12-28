"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

function CancelInner() {
  const requestId = useSearchParams().get("requestId") || "";
  return (
    <div className="mx-auto max-w-lg py-8">
      <Card className="p-8 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-100"><XCircle className="size-9" /></span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-forest-950">Payment cancelled</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">No money was taken. Your request is still awaiting payment — you can retry whenever you are ready, and you will only ever be charged once for a verified payment.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          {requestId ? <Button asChild><Link href={`/dashboard/requests/${requestId}`}>Back to request &amp; pay</Link></Button> : null}
          <Button asChild variant="outline"><Link href="/dashboard/payments">Payment history</Link></Button>
        </div>
      </Card>
    </div>
  );
}

export default function PaymentCancelPage() {
  return <Suspense fallback={null}><CancelInner /></Suspense>;
}
