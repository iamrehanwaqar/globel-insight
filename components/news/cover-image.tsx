"use client";
import Image from "next/image";
import { useState } from "react";
import { CategoryFallback } from "./category-fallback";

export function CoverImage({src, fallback, alt, category, priority = false, sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw", className = ""}: {
  src?:string|null; fallback?:string; alt:string; category:string; priority?:boolean; sizes?:string; className?:string;
}) {
  const [failed,setFailed] = useState<string[]>([]);
  const chosen = src && !failed.includes(src) ? src : fallback && !failed.includes(fallback) ? fallback : undefined;
  return chosen ? <Image key={chosen} src={chosen} alt={alt} fill priority={priority} sizes={sizes}
    unoptimized className={"object-cover "+className}
    onError={()=>setFailed(old=>old.includes(chosen)?old:[...old,chosen])} /> : <CategoryFallback category={category}/>;
}
