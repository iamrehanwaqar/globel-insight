import type {Metadata} from "next";
import Link from "next/link";
import {ArticleCard} from "@/components/news/article-card";
import {getArticles,getArticleDate,formatDate} from "@/lib/news";
export const metadata:Metadata={title:"Reading Briefing",description:"Catch up on the latest available Global Insight articles.",alternates:{canonical:"/daily"},robots:{index:false,follow:true}};
export const dynamic="force-dynamic";
export default async function DailyIntelligencePage(){
 const articles=(await getArticles()).filter(article=>article.slug?.current).sort((a,b)=>Date.parse(getArticleDate(b))-Date.parse(getArticleDate(a)));
 const latest=articles.slice(0,6);
 return <main className="magazine-home">
  <section className="magazine-archive-head"><div><p className="reader-eyebrow">READING BRIEFING</p><h1>Your next reads.</h1><p>A selection of the most recently published articles. Each retains its original publication date.</p></div>{latest[0]&&<div className="magazine-masthead-links"><span>Latest publication: {formatDate(getArticleDate(latest[0]))}</span><Link href="/blog">All articles &#8599;</Link></div>}</section>
  <section className="magazine-archive"><div className="magazine-section-head"><div><p className="reader-eyebrow">LATEST COVERAGE</p><h2>Explore the available stories</h2></div><Link href="/blog">Full archive &#8599;</Link></div>{latest.length?<div className="magazine-grid">{latest.map((article,index)=><ArticleCard article={article} key={article._id} priority={index===0}/>)}</div>:<div className="magazine-empty"><h2>New stories are coming.</h2><Link href="/blog">Visit the archive</Link></div>}</section>
 </main>
}
