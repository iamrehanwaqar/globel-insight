import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/news/article-card";
import { StoryCard } from "@/components/story/story-card";
import { getArticles, getCategories } from "@/lib/news";
import { originalArticlePath } from "@/lib/article-path";
import { getStories } from "@/lib/stories";

export const metadata: Metadata = {
  title: "AI, Current Affairs & Entertainment Articles",
  description: "Read Global Insight's latest source-backed articles on AI, world affairs, movies, series and technology. Explore by topic or search the archive.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({searchParams}:{searchParams:Promise<{q?:string;category?:string;page?:string}>}) {
  const params=await searchParams;
  const [articles,stories]=await Promise.all([getArticles(),getStories()]);
  const genuine=stories.filter(story=>!originalArticlePath(story));
  const categories=Array.from(new Set([...getCategories(articles),...genuine.map(story=>story.category)]));
  const query=(params.q || "").trim().toLowerCase();
  const category=params.category || "";
  const searchHref=(cat:string,nextPage=1)=>{const p=new URLSearchParams();if(cat)p.set("category",cat);if(params.q?.trim())p.set("q",params.q.trim());if(nextPage>1)p.set("page",String(nextPage));return "/blog"+(p.size?"?"+p.toString():"")};
  const filteredArticles=articles.filter(article=>{
    const text=[article.title,article.excerpt,article.category,article.tags?.join(" ")].join(" ").toLowerCase();
    return (!category || article.category===category || article.categories?.includes(category))&&(!query||text.includes(query));
  });
  const filteredStories=genuine.filter(story=>{
    const text=[story.headline,story.whatHappened,story.category,story.sourceNames.join(" ")].join(" ").toLowerCase();
    return (!category||story.category===category)&&(!query||text.includes(query));
  });
  const allItems=[...filteredArticles.map(article=>({type:"article" as const,article})),...filteredStories.map(story=>({type:"story" as const,story}))];
  const total=allItems.length,perPage=9,totalPages=Math.max(1,Math.ceil(total/perPage));
  const parsed=Number(params.page || 1);
  const page=Number.isFinite(parsed)?Math.min(totalPages,Math.max(1,Math.floor(parsed))):1;
  const visible=allItems.slice((page-1)*perPage,page*perPage);
  return <main className="magazine-home">
    <header className="magazine-archive-head">
      <div><p className="reader-eyebrow">THE GLOBAL INSIGHT ARCHIVE</p><h1>Explore the stories.</h1><p>Browse our analysis, discover a new topic, and read the full story.</p></div>
      <form className="magazine-search" action="/blog"><label htmlFor="archive-search">Search our articles</label><div><input id="archive-search" name="q" defaultValue={params.q} placeholder="Try AI, energy or global policy"/>{category&&<input type="hidden" name="category" value={category}/>}<button type="submit" aria-label="Search stories">Search ↗</button></div></form>
    </header>
    <nav className="magazine-topic-rail" aria-label="Filter articles by topic"><span>TOPICS</span><Link aria-current={!category?"page":undefined} href={searchHref("")}>All articles</Link>{categories.map(cat=><Link aria-current={category===cat?"page":undefined} key={cat} href={searchHref(cat)}>{cat}</Link>)}{query&&<Link href="/blog">Clear search ×</Link>}</nav>
    <section className="magazine-archive">
      <div className="magazine-section-head"><div><p className="reader-eyebrow">{query?"SEARCH RESULTS":category||"ALL STORIES"}</p><h2>{query?"Results for “"+params.q+"”":"Latest "+(category||"articles")}</h2></div><span>{total} {total===1?"story":"stories"}</span></div>
      {visible.length>0?<div className="magazine-grid">{visible.map((item,index)=>item.type==="article"?<ArticleCard key={item.article._id} article={item.article} priority={index<2}/>:<StoryCard story={item.story} key={item.story.id} priority={index<2}/>)}</div>:<div className="magazine-empty"><h3>No stories found.</h3><p>Try a different search term or explore the full archive.</p><Link className="magazine-button" href="/blog">View all articles ↗</Link></div>}
      {totalPages>1&&<nav aria-label="Article pages" className="magazine-pagination">{page>1?<Link href={searchHref(category,page-1)}>← Previous</Link>:<span/>}<span>Page {page} of {totalPages}</span>{page<totalPages?<Link href={searchHref(category,page+1)}>Next →</Link>:<span/>}</nav>}
    </section>
    <section className="magazine-discover"><div><p className="reader-eyebrow">QUICK BRIEFING</p><h2>Catch up on the world.</h2><p>Visit the daily briefing for a shorter overview of recent stories.</p></div><Link className="magazine-button" href="/daily">Daily briefing ↗</Link></section>
  </main>;
}
