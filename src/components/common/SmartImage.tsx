"use client";
import { useState } from "react";
import Image from "next/image";
import { Recycle } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Image with a guaranteed fallback: broken/empty/missing images render a
 * branded placeholder tile instead of a broken-image icon (per spec §8.4).
 */
export function SmartImage({
  src, alt, className, fill = true, sizes = "(max-width: 768px) 100vw, 400px",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cn("flex items-center justify-center bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950 text-lime", fill ? "absolute inset-0" : "h-44 w-full", className)} role="img" aria-label={alt}>
        <div className="flex flex-col items-center gap-2 p-4 text-center">
          <Recycle className="size-10 opacity-90" />
          <span className="text-xs font-semibold text-white/85">{alt}</span>
        </div>
      </div>
    );
  }
  if (fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={className}
        onError={() => setFailed(true)}
        unoptimized={src.endsWith(".svg")}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={500}
      className={className}
      onError={() => setFailed(true)}
      unoptimized={src.endsWith(".svg")}
    />
  );
}
