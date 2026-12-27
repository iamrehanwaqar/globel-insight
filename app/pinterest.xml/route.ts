import { client } from "@/lib/sanity";
export const dynamic = "force-dynamic";
const SITE = "https://globel-insight.vercel.app";
const START = "2026-12-27T00:00:00Z";
const PILOT = "one-piece-2027-release-guide";
const PILOT_IMAGE = "https://cdn.sanity.io/images/roa0vh8v/production/29c262f5186fcc0a2a3aa45634182ba2ee08a52b-1200x905.jpg";
type PinArticle = {slug: string; title?: string; description?: string; publishedAt?: string; image?: string; imageMime?: string};
function xml(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
}
export async function GET() {
  const articles = await client.fetch<PinArticle[]>(`*[
    _type == "post" && !(_id in path("drafts.**")) &&
    coalesce(status, "published") == "published" && defined(publishedAt) && publishedAt <= now() && defined(slug.current) &&
    (slug.current == $pilot || (publishedAt >= $start && pinterestReady == true))
  ] | order(publishedAt asc) {
    "slug":slug.current, "title":coalesce(seoTitle,title), "description":coalesce(seoDescription,excerpt), publishedAt,
    "image":coalesce(pinterestImage.asset->url,mainImage.asset->url),
    "imageMime":coalesce(pinterestImage.asset->mimeType,mainImage.asset->mimeType)
  }`, {pilot:PILOT,start:START}, {perspective:"published",next:{revalidate:120}});
  if (!Array.isArray(articles)) throw new Error("Invalid Pinterest feed data");
  const seen = new Set<string>(); const items: string[] = [];
  for(const article of articles){
    if(!/^[a-z0-9-]+$/.test(article.slug)||!article.title||!article.description||!article.publishedAt||seen.has(article.slug)) continue;
    const date=new Date(article.publishedAt); if(!Number.isFinite(date.getTime())) continue;
    const image=article.slug===PILOT?PILOT_IMAGE:article.image;
    if(!image||!/^https:\/\/cdn\.sanity\.io\/images\//.test(image)) continue;
    const mime=article.slug===PILOT?"image/jpeg":article.imageMime;
    if(!mime||!["image/jpeg","image/png","image/webp"].includes(mime)) continue;
    const url=SITE+"/blog/"+article.slug; seen.add(article.slug);
    items.push(`<item><title>${xml(article.title.slice(0,100))}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(article.description.slice(0,500))}</description><pubDate>${date.toUTCString()}</pubDate><media:content url="${xml(image)}" type="${xml(mime)}" medium="image"/></item>`);
  }
  const body=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>Global Insight</title><link>${SITE}</link><description>Selected Global Insight articles for Pinterest</description>${items.join("")}</channel></rss>`;
  return new Response(body,{headers:{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, s-maxage=120, stale-while-revalidate=60"}});
}
