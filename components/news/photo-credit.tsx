import type { EditorialPhoto } from "@/lib/article-cover";

export function PhotoCredit({photo, compact = false}:{photo:EditorialPhoto;compact?:boolean}) {
  return <span className={compact ? "text-[0.68rem] leading-4 opacity-70" : "text-xs leading-5 opacity-75"}>
    {!compact && <>{photo.caption} </>}
    {photo.kind === "illustration" ? "Illustration" : "Photo"}: {photo.source ? <a href={photo.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-emerald-400">{photo.credit}</a> : photo.credit}
    {photo.license && <> · {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-emerald-400">{photo.license}</a> : photo.license}</>}
    {!compact && photo.source && " · Resized for Web; display crop may vary."}
  </span>;
}
