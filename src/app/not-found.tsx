import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-forest-800 text-lime"><Compass className="size-7" /></span>
      <h1 className="font-display text-2xl font-extrabold text-forest-950">Page not found</h1>
      <p className="text-sm text-muted-foreground">The page you are looking for has been collected and recycled — it is no longer here.</p>
      <div className="mt-2 flex gap-2">
        <Button asChild><Link href="/">Go home</Link></Button>
        <Button asChild variant="outline"><Link href="/waste-categories">Browse categories</Link></Button>
      </div>
    </div>
  );
}
