"use client";
import { CoverImage } from "@/components/news/cover-image";
export function HeroImage({src,alt,category,fallback}:{src?:string;alt:string;category:string;fallback?:string}) {
  return <CoverImage src={src} fallback={fallback} alt={alt} category={category} priority sizes="100vw"/>;
}
