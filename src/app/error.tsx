"use client";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-red-50 text-red-600 ring-1 ring-red-100"><AlertTriangle className="size-7" /></span>
      <h1 className="font-display text-2xl font-extrabold text-forest-950">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">Please try again. If the problem continues, contact support at hello@ecocycle.local.</p>
      <Button className="mt-2" onClick={() => reset()}>Try again</Button>
    </div>
  );
}
