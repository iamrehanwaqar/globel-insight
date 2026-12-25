"use client";
import Link from "next/link";
import { originalArticlePath } from "@/lib/article-path";
import type { Story } from "@/lib/stories";
import { CoverImage } from "@/components/news/cover-image";
import { articleCoverFallback, photoCredit } from "@/lib/article-cover";
import { PhotoCredit } from "@/components/news/photo-credit";

function timeAgo(dateStr:string) {
  const minutes=Math.max(0,Math.floor((Date.now()-new Date(dateStr).getTime())/60000));
  if(minutes<1)return "Just now";
  if(minutes<60)return minutes+"m ago";
  const hours=Math.floor(minutes/60);
  return hours<24?hours+"h ago":Math.floor(hours/24)+"d ago";
}
export function StoryCard({story,featured=false,priority=false}:{story:Story;featured?:boolean;priority?:boolean}) {
  const original=originalArticlePath(story);
  const slug=original?.split("/").at(-1);
  const href=original || "/story/"+story.slug;
  const photo=photoCredit(story.heroImage);
  return <article className={"magazine-card group "+(featured?"magazine-card-featured":"")}>
    <Link href={href} className="magazine-card-link">
      <div className="magazine-card-image">
        <CoverImage src={story.heroImage} fallback={articleCoverFallback(slug)} alt={photo?.alt || story.headline} category={story.category} priority={priority} className="transition-transform duration-500 group-hover:scale-[1.035]"/>
        <span className="magazine-kicker">{story.category}</span>
      </div>
      <div className="magazine-card-copy"><div className="magazine-card-meta">{timeAgo(story.lastUpdated)}{!original&&<> · {story.sourceCount} source{story.sourceCount===1?"":"s"}</>}</div><h3>{story.headline}</h3><p>{story.whatHappened}</p><span className="magazine-card-read">{original?"Read article":"Read briefing"} <span aria-hidden="true">→</span></span></div>
    </Link>
    {photo?.source&&<div className="magazine-card-credit"><PhotoCredit photo={photo} compact/></div>}
  </article>;
}
