"use client";
import Link from "next/link";
import { NewsArticle, formatDate, getArticleDate, readingTime } from "@/lib/news";
import { urlFor } from "@/lib/sanity";
import { articleCoverFallback, photoCredit, resolveArticleCover } from "@/lib/article-cover";
import { CoverImage } from "./cover-image";
import { PhotoCredit } from "./photo-credit";

export function ArticleCard({article,priority=false,featured=false}:{article:NewsArticle;priority?:boolean;featured?:boolean}) {
  const slug=article.slug?.current;
  const href=slug?"/blog/"+slug:"/blog";
  const title=article.title || "Untitled article";
  const category=article.category || "Global";
  let candidate=article.imageUrl || undefined;
  if(!candidate && article.mainImage) {
    try {candidate=urlFor(article.mainImage).width(1280).url()} catch {}
  }
  const image=resolveArticleCover(candidate,slug);
  const photo=photoCredit(image);
  return <article className={"magazine-card group "+(featured?"magazine-card-featured":"")}>
    <Link href={href} className="magazine-card-link">
      <div className="magazine-card-image">
        <CoverImage src={image} fallback={articleCoverFallback(slug)} alt={photo?.alt || title} priority={priority} category={category} className="transition-transform duration-500 group-hover:scale-[1.035]"/>
        <span className="magazine-kicker">{category}</span>
      </div>
      <div className="magazine-card-copy">
        <div className="magazine-card-meta">{formatDate(getArticleDate(article))}{article.body?.length ? <> · {readingTime(article.body,article.excerpt)} min read</> : ""}</div>
        <h3>{title}</h3>
        {article.excerpt?.trim() && <p>{article.excerpt}</p>}
        <span className="magazine-card-read">Read article <span aria-hidden="true">→</span></span>
      </div>
    </Link>
    {photo?.source && <div className="magazine-card-credit"><PhotoCredit photo={photo} compact/></div>}
  </article>;
}
