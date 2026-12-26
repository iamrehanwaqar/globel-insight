import type {Metadata} from "next";
import Link from "next/link";
import {ArticleCard} from "@/components/news/article-card";
import {HomeSpotlight,type SpotlightStory} from "@/components/news/home-spotlight";
import {StoryCard} from "@/components/story/story-card";
import {getArticles,getArticleDate,formatDate,getCategories} from "@/lib/news";
import {resolveArticleCover,articleCoverFallback,photoCredit} from "@/lib/article-cover";
import {originalArticlePath} from "@/lib/article-path";
import {getStories} from "@/lib/stories";
import {getServerPreferences} from "@/lib/preferences";
export const metadata:Metadata={title:{absolute:"Global Insight | AI, World Affairs & Entertainment"},description:"Source-backed explainers on artificial intelligence, world affairs, film and streaming. Explore timely stories, release guides and useful context.",alternates:{canonical:"/"},openGraph:{title:"Global Insight | AI, World Affairs & Entertainment",description:"Source-backed explainers on AI, world affairs, film and streaming.",siteName:"Global Insight",type:"website"},twitter:{card:"summary_large_image",title:"Global Insight | AI, World Affairs & Entertainment",description:"Source-backed explainers on AI, world affairs, film and streaming."}};
export default async function Home(){
 const [articles,stories,prefs]=await Promise.all([getArticles(),getStories(),getServerPreferences()]);
 const published=articles.filter(article=>article.slug?.current);
 const focus:SpotlightStory[]=published.slice(0,3).map(article=>{
   const image=resolveArticleCover(article.imageUrl,article.slug?.current);
   return {id:article._id,href:"/blog/"+article.slug!.current,title:article.title||"Global Insight",category:article.category||"Global",excerpt:article.excerpt||"",date:formatDate(getArticleDate(article)),dateTime:getArticleDate(article),author:article.author?.name||"Global Insight Desk",image,fallback:articleCoverFallback(article.slug?.current),photo:photoCredit(image)}
 });
 const genuine=stories.filter(story=>!originalArticlePath(story));
 const remaining=published.filter(article=>article._id!==published[0]?._id);
 const personalized=remaining.filter(article=>prefs.followedTopics.includes(article.category||"Global"));
 const latest=[...personalized,...remaining.filter(article=>!personalized.includes(article))].slice(0,6);
 const categories=Array.from(new Set([...getCategories(published),...genuine.map(story=>story.category)]));
 return <main className="magazine-home gi-home"><div className="gi-home-frame">
  <section className="gi-edition-head" aria-labelledby="gi-main-title">
   <div className="gi-edition-overline"><span><span className="gi-edition-rule"/> INDEPENDENT PERSPECTIVES</span><span className="gi-edition-number">GLOBAL INSIGHT / EDITORIAL</span></div>
   <div className="gi-edition-intro"><div><h1 id="gi-main-title">The world,<br/><em>in focus.</em></h1></div><div className="gi-edition-description"><p>Go beyond the headline. Explore the developments shaping technology, society and the world around us.</p><Link className="gi-text-link" href="/blog">Discover the stories <span aria-hidden="true">&#8599;</span></Link></div></div>
   <nav className="gi-home-topics" aria-label="Explore topics"><span>EXPLORE</span><Link href="/blog">All stories</Link>{categories.map(category=><Link key={category} href={"/blog?category="+encodeURIComponent(category)}>{category}</Link>)}<Link href="/following">Follow topics +</Link><Link className="gi-topic-end" href="/daily">Daily briefing &#8599;</Link></nav>
  </section>
  {focus.length>0?<HomeSpotlight stories={focus}/>:<section className="gi-home-empty"><span className="gi-kicker">IN FOCUS</span><h2>The next story is coming.</h2><Link className="gi-solid-link" href="/blog">Explore the archive &#8594;</Link></section>}
  {latest.length>0&&<section className="gi-coverage"><div className="gi-section-heading"><div><span className="gi-kicker">{personalized.length?"YOUR INTERESTS":"THE READING ROOM"}</span><h2>{personalized.length?"Your global briefing":"Stories worth your time."}</h2></div><Link className="gi-text-link" href="/blog">View all {published.length} articles <span aria-hidden="true">&#8599;</span></Link></div><div className="magazine-grid">{latest.map((article,index)=><ArticleCard key={article._id} article={article} priority={index===0}/>)}</div></section>}
  {genuine.length>0&&<section className="gi-coverage"><div className="gi-section-heading"><div><span className="gi-kicker">INTELLIGENCE BRIEFINGS</span><h2>From different perspectives.</h2></div><Link className="gi-text-link" href="/daily">All briefings &#8599;</Link></div><div className="magazine-grid">{genuine.slice(0,6).map(story=><StoryCard key={story.id} story={story}/>)}</div></section>}
  <section className="gi-discovery"><div className="gi-discovery-art" aria-hidden="true"><div/><div/><div/><span>GI.</span></div><div className="gi-discovery-copy"><span className="gi-kicker">FIND YOUR NEXT READ</span><h2>Stay curious.</h2><p>Read the full story, explore an emerging topic, or catch up with our briefing.</p><div className="gi-discovery-links"><Link href="/search">Search the archive &#8599;</Link><Link href="/daily">Daily briefing &#8599;</Link><Link href="/following">Follow your interests &#8599;</Link></div></div></section>
 </div></main>
}
