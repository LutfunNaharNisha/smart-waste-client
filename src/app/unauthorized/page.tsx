import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-forest-800 text-lime"><Lock className="size-7" /></span>
      <h1 className="font-display text-2xl font-extrabold text-forest-950">Unauthorized access</h1>
      <p className="text-sm text-muted-foreground">You need to be signed in with the right role to view this page.</p>
      <div className="mt-2 flex gap-2">
        <Button asChild><Link href="/login">Login</Link></Button>
        <Button asChild variant="outline"><Link href="/">Home</Link></Button>
      </div>
    </div>
  );
}
