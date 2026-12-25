import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/news/article-card";
import { CoverImage } from "@/components/news/cover-image";
import { PhotoCredit } from "@/components/news/photo-credit";
import { StoryCard } from "@/components/story/story-card";
import { getArticles, getArticleDate, formatDate, getCategories } from "@/lib/news";
import { resolveArticleCover, articleCoverFallback, photoCredit } from "@/lib/article-cover";
import { originalArticlePath } from "@/lib/article-path";
import { getStories } from "@/lib/stories";
import { BreakingNewsTicker } from "@/components/story/breaking-news-ticker";
import { getServerPreferences } from "@/lib/preferences";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [articles,stories,prefs]=await Promise.all([getArticles(),getStories(),getServerPreferences()]);
  const feature=articles[0];
  const genuineStories=stories.filter(story=>!originalArticlePath(story));
  const remaining=articles.filter(article=>article._id!==feature?._id);
  const prioritized=remaining.filter(article=>prefs.followedTopics.includes(article.category || "Global"));
  const latest=[...prioritized,...remaining.filter(article=>!prioritized.includes(article))].slice(0,6);
  const categories=Array.from(new Set([...getCategories(articles),...genuineStories.map(story=>story.category)]));
  const image=feature?resolveArticleCover(feature.imageUrl,feature.slug?.current):undefined;
  const photo=photoCredit(image);
  return <main className="magazine-home">
    {stories.length>0 && <BreakingNewsTicker stories={stories}/>}
    <div className="magazine-masthead">
      <div><p className="reader-eyebrow">GLOBAL INSIGHT / THE BIG PICTURE</p><h1>Understand what’s<br className="hidden sm:block"/> changing our world.</h1><p>Explore the stories, ideas and technology shaping the world around us.</p></div>
      <div className="magazine-masthead-links"><Link href="/blog">Explore articles <span aria-hidden="true">→</span></Link><Link href="/daily">Daily briefing</Link></div>
    </div>
    <nav className="magazine-topic-rail" aria-label="Explore topics"><span>EXPLORE</span><Link href="/blog">All stories</Link>{categories.map(category=><Link key={category} href={"/blog?category="+encodeURIComponent(category)}>{category}</Link>)}<Link href="/following">Follow topics +</Link></nav>

    {feature ? <section className="magazine-feature" aria-labelledby="featured-title">
      <div className="magazine-feature-copy"><span className="reader-eyebrow">FEATURED STORY / {feature.category || "GLOBAL"}</span>
        <Link href={"/blog/"+feature.slug?.current}><h2 id="featured-title">{feature.title}</h2></Link>
        {feature.excerpt?.trim() && <p>{feature.excerpt}</p>}
        <div className="magazine-feature-meta"><time dateTime={getArticleDate(feature)}>{formatDate(getArticleDate(feature))}</time><span>·</span><span>{feature.author?.name || "Global Insight Desk"}</span></div>
        <Link className="magazine-button" href={"/blog/"+feature.slug?.current}>Read the full article <span aria-hidden="true">↗</span></Link>
      </div>
      <figure className="magazine-feature-figure">
        <Link href={"/blog/"+feature.slug?.current} aria-label={"Read "+feature.title} className="magazine-feature-media group">
          <CoverImage src={image} fallback={articleCoverFallback(feature.slug?.current)} category={feature.category || "Global"} alt={photo?.alt || feature.title || "Featured cover"} priority sizes="(max-width: 900px) 100vw, 55vw" className="transition-transform duration-500 group-hover:scale-[1.03]"/>
        </Link>
        {photo && <figcaption><PhotoCredit photo={photo} compact/></figcaption>}
      </figure>
    </section> : <section className="magazine-empty"><h2>The next story is coming.</h2><p>Browse the full archive or daily briefing.</p><Link className="magazine-button" href="/blog">Explore the archive ↗</Link></section>}

    {latest.length>0 && <section className="magazine-latest"><div className="magazine-section-head"><div><p className="reader-eyebrow">{prioritized.length?"YOUR INTERESTS":"LATEST COVERAGE"}</p><h2>{prioritized.length?"Your Global Briefing":"The latest stories"}</h2><p>Ideas and analysis to help you see the bigger picture.</p></div><Link href="/blog">View all articles →</Link></div><div className="magazine-grid">{latest.map((article,index)=><ArticleCard article={article} priority={index<2} key={article._id}/>)}</div></section>}

    {genuineStories.length>0 && <section className="magazine-latest"><div className="magazine-section-head"><div><p className="reader-eyebrow">MULTI-SOURCE COVERAGE</p><h2>Intelligence briefings</h2></div><Link href="/daily">All briefings →</Link></div><div className="magazine-grid">{genuineStories.slice(0,6).map(story=><StoryCard key={story.id} story={story}/>)}</div></section>}
    <section className="magazine-discover"><div><p className="reader-eyebrow">FIND YOUR NEXT READ</p><h2>Curiosity is the starting point.</h2><p>Search the archive, explore a topic, or catch up with the daily briefing.</p></div><div className="magazine-discover-links"><Link href="/search">Search stories <span>↗</span></Link><Link href="/following">Manage your topics <span>↗</span></Link><Link href="/daily">Read the daily briefing <span>↗</span></Link></div></section>
  </main>;
}
