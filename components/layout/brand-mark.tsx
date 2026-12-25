import Link from "next/link";

export function BrandMark({footer=false}:{footer?:boolean}) {
 return <Link href="/" className={"gi-brand"+(footer?" gi-brand-footer":"")} aria-label="Global Insight — home">
  <svg viewBox="0 0 48 48" className="gi-brand-icon" fill="none" aria-hidden="true"><rect width="48" height="48" rx="12" fill="currentColor"/><circle cx="24" cy="24" r="15" stroke="var(--gi-brand-cut)" strokeWidth="1.65"/><path d="M9 24h30M24 9c-7 6.4-7 23.6 0 30M24 9c7 6.4 7 23.6 0 30" stroke="var(--gi-brand-cut)" strokeWidth="1.5"/><path d="M16 14l20 20M31.5 13l4.5 1.4-1.4 4.5" stroke="var(--gi-brand-cut)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/><circle cx="24" cy="24" r="3.4" fill="var(--gi-brand-cut)"/></svg>
  <span className="gi-wordmark">Global<span>Insight<span className="gi-wordmark-dot">.</span></span><small>THE WORLD IN FOCUS</small></span>
 </Link>
}
