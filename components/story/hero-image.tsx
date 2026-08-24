"use client";

import Image from "next/image";
import { useState } from "react";
import { CategoryFallback } from "@/components/news/category-fallback";

const FALLBACK_GRADIENT = "from-slate-800 via-slate-900 to-black";

export function HeroImage({
  src,
  alt,
  category,
}: {
  src?: string;
  alt: string;
  category: string;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "error">(
    src ? "loading" : "error"
  );

  return (
    <>
      {state === "loading" && (
        <div className="absolute inset-0 animate-pulse">
          <div className={`absolute inset-0 bg-gradient-to-br ${FALLBACK_GRADIENT}`} />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent)] animate-[shimmer_2s_infinite]" />
        </div>
      )}

      {src && (
        <Image
          src={src}
          alt={alt}
          fill
          priority
          sizes="100vw"
          className={`object-cover transition-opacity duration-700 ${state === "loaded" ? "opacity-100" : "opacity-0"}`}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          quality={85}
        />
      )}

      {state === "error" && <CategoryFallback category={category} />}
    </>
  );
}
