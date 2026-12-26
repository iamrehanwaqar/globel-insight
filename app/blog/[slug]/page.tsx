import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { ArticleCard } from "@/components/news/article-card";
import { CoverImage } from "@/components/news/cover-image";
import { PhotoCredit } from "@/components/news/photo-credit";
import { ReaderControls } from "@/components/news/reader-controls";
import { UserActions } from "@/components/user/user-actions";
import { formatDate, getArticle, getArticleDate, getArticles, readingTime } from "@/lib/news";
import type { NewsArticle } from "@/lib/news";
import { urlFor } from "@/lib/sanity";
import { articleCoverFallback, resolveArticleCover, photoCredit, articleInlinePhotos } from "@/lib/article-cover";
import type { EditorialPhoto } from "@/lib/article-cover";
import { normalizeArticleBody, articleText, articleExcerpt, readerSections } from "@/lib/article-reader";

type Props = { params: Promise<{ slug: string }> };
type PortableBlockProps = { children?:ReactNode; value?:{_key?:string} };
const site = () => process.env.NEXT_PUBLIC_SITE_URL || "https://globel-insight.vercel.app";
function detailImage(post: NewsArticle) {
  let source=post.imageUrl || undefined;
  if(!source && post.mainImage) {try {source=urlFor(post.mainImage).width(1400).url()} catch {}}
  return resolveArticleCover(source,post.slug?.current);
}
function articleDescription(post: NewsArticle) {
  return post.seoDescription?.trim() || articleExcerpt(normalizeArticleBody(post.body),post.excerpt) || "Global Insight news and analysis.";
}

export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {slug}=await params;
  const post=await getArticle(slug);
  if(!post) return {title:"Article not found",robots:{index:false,follow:true}};
  const title=post.seoTitle || post.title || "Global Insight article";
  const description=articleDescription(post);
  const image=detailImage(post);
  return {
    title,description,alternates:{canonical:"/blog/"+slug}, robots:{index:true,follow:true,"max-image-preview":"large"},
    openGraph:{title,description,type:"article",publishedTime:getArticleDate(post),images:image?[{url:image,alt:title}]:undefined},
    twitter:{card:"summary_large_image",title,description,images:image?[image]:undefined},
  };
}
function ContextImage({photo}:{photo:EditorialPhoto}) {
  return <figure className="reader-context-image"><div className="reader-context-media"><Image src={photo.src} alt={photo.alt} fill unoptimized sizes="(max-width: 600px) 100vw, 690px" className="object-cover"/></div>
    <figcaption><span className="reader-eyebrow">VISUAL CONTEXT</span><PhotoCredit photo={photo}/></figcaption>
  </figure>;
}
type CmsImageValue = {asset?:{_ref?:string};alt?:string;caption?:string};
function CmsInlineImage({value}:{value?:CmsImageValue}) {
  const ref=value?.asset?._ref;
  const dimensions=ref?.match(/^image-[a-z0-9]+-(\d+)x(\d+)-[a-z0-9]+$/i);
  if(!ref || !dimensions) return null;
  const width=Number(dimensions[1]), height=Number(dimensions[2]);
  if(!width || !height) return null;
  let src:string;
  try { src=urlFor(ref).width(Math.min(width,1400)).url(); } catch { return null; }
  return <figure className="reader-context-image">
    <Image src={src} alt={value?.alt || "Article illustration"} width={width} height={height} unoptimized sizes="(max-width: 700px) 100vw, 690px" style={{width:"100%",height:"auto",display:"block"}}/>
    {value?.caption && <figcaption><span className="reader-eyebrow">VISUAL CONTEXT</span>{value.caption}</figcaption>}
  </figure>;
}
const portableComponents={
  types:{image:CmsInlineImage},
  block:{
    h1:({children,value}:PortableBlockProps)=><h2 id={value?._key}>{children}</h2>,
    h2:({children,value}:PortableBlockProps)=><h2 id={value?._key}>{children}</h2>,
    h3:({children,value}:PortableBlockProps)=><h3 id={value?._key}>{children}</h3>,
    h4:({children,value}:PortableBlockProps)=><h4 id={value?._key}>{children}</h4>,
    blockquote:({children}:PortableBlockProps)=><blockquote>{children}</blockquote>,
  },
};

export default async function PostPage({params}:Props) {
  const {slug}=await params;
  const post=await getArticle(slug);
  if(!post) notFound();
  const allArticles=await getArticles();
  const candidates=allArticles.filter(article=>article._id!==post._id);
  const related=[...candidates.filter(a=>a.category===post.category),...candidates.filter(a=>a.category!==post.category)].slice(0,3);
  const title=post.title || "Global Insight article";
  const category=post.category || "Global";
  const body=normalizeArticleBody(post.body);
  const fullText=articleText(body);
  const hasBody=fullText.length > 30;
  const sections=readerSections(body);
  const headings=sections.filter(section=>section.title).map(({id,title})=>({id,title}));
  const excerpt=articleExcerpt(body,post.excerpt);
  const image=detailImage(post), photo=photoCredit(image), inline=articleInlinePhotos(slug);
  const coverMeta=post.mainImage && typeof post.mainImage==="object" ? post.mainImage as CmsImageValue : undefined;
  const previews=sections.filter(section=>section.title && section.lead).slice(0,3);
  const url=new URL("/blog/"+slug,site()).href, shareUrl=encodeURIComponent(url), shareTitle=encodeURIComponent(title);
  const shareLinks=[{label:"X",href:`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`},{label:"LinkedIn",href:`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`},{label:"Email",href:`mailto:?subject=${shareTitle}&body=${shareUrl}`}];
  const jsonLd={
    "@context":"https://schema.org","@type":"NewsArticle",headline:title,description:articleDescription(post),
    datePublished:getArticleDate(post),author:post.author?.name?{"@type":"Person",name:post.author.name}:{"@type":"Organization",name:"Global Insight Desk"},
    ...(image?{image:[new URL(image,site()).href]}:{}),mainEntityOfPage:url,publisher:{"@type":"Organization",name:"Global Insight"},
    ...(hasBody?{wordCount:fullText.split(/\s+/).length}:{}),
  };
  const photoPositions = inline.map((_,i)=>Math.min(sections.length-2,Math.max(0,Math.round((i+1)*sections.length/(inline.length+1))-1)));
  return <main className="reader-page" id="top">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,"\\u003c")}}/>
    <article>
      <div className="reader-top-wrap">
        <nav aria-label="Breadcrumb" className="reader-breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/blog">Articles</Link><span aria-hidden="true">/</span><Link href={"/blog?category="+encodeURIComponent(category)}>{category}</Link></nav>
        <header className="reader-hero">
          <div className="reader-hero-copy">
            <Link className="reader-eyebrow reader-topic" href={"/blog?category="+encodeURIComponent(category)}>{category} / ANALYSIS</Link>
            <h1>{title}</h1>
            {excerpt && <p className="reader-standfirst">{excerpt}</p>}
            <div className="reader-author"><span className="reader-avatar" aria-hidden="true">GI</span><div><strong>{post.author?.name || "Global Insight Desk"}</strong><span><time dateTime={getArticleDate(post)}>{formatDate(getArticleDate(post))}</time> · {readingTime(body,excerpt)} min read</span></div></div>
          </div>
          <figure className="reader-hero-figure"><div className="reader-hero-media">{slug==="one-piece-2027-release-guide" ? <iframe title="THE ONE PIECE official trailer" src="https://www.youtube-nocookie.com/embed/dywWkusTgcU" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{display:"block",width:"100%",height:"100%",border:0}}/> : <CoverImage src={image} fallback={articleCoverFallback(slug)} alt={photo?.alt || coverMeta?.alt || title} category={category} priority sizes="(max-width: 900px) 100vw, 55vw"/>}</div>{slug==="one-piece-2027-release-guide" ? <figcaption>Official THE ONE PIECE trailer, published by the franchise. <a href="https://www.youtube.com/watch?v=dywWkusTgcU" target="_blank" rel="noopener noreferrer">Watch on YouTube</a> · <a href="https://the-one-piece.net/en/news/261203-1.html" target="_blank" rel="noopener noreferrer">Official announcement</a>.</figcaption> : photo ? <figcaption><PhotoCredit photo={photo}/></figcaption> : coverMeta?.caption ? <figcaption>{coverMeta.caption}</figcaption> : null}</figure>
        </header>
      </div>
      <div className="reader-grid">
        <aside className="reader-sidebar"><ReaderControls headings={headings}/></aside>
        <div className="reader-main">
          {previews.length>0 && <section aria-label="Article highlights" className="reader-highlights"><p className="reader-eyebrow">STORY HIGHLIGHTS</p><h2>What you'll discover</h2><div className="reader-highlight-grid">
            {previews.map((section,i)=><details key={section.id} className="reader-highlight"><summary><span className="reader-highlight-number">{String(i+1).padStart(2,"0")}</span><strong>{section.title}</strong><span aria-hidden="true" className="reader-chevron">+</span></summary><p>{section.lead}</p><a href={"#"+section.id}>Read this section →</a></details>)}
          </div></section>}
          <div className="reader-action-bar"><UserActions articleSlug={slug} articleTitle={title}/><details><summary>Share article</summary><div className="reader-share-options">{shareLinks.map(item=><a key={item.label} href={item.href}>{item.label}</a>)}</div></details></div>
          <div id="article-content" className="prose-news reader-prose">
            {hasBody?sections.map((section,i)=><section key={section.id} className="reader-text-section">
              <PortableText value={section.blocks} components={portableComponents}/>
              {inline.filter((_,index)=>photoPositions[index]===i).map(p=><ContextImage key={p.src} photo={p}/>)}
            </section>):<div className="reader-brief"><p>{excerpt}</p><p>This is a short brief. Browse the latest related reporting below.</p></div>}
          </div>
          {post.tags?.length ? <div className="reader-tags"><p className="reader-eyebrow">EXPLORE TOPICS</p><div>{post.tags.map(tag=><Link key={tag} href={"/blog?q="+encodeURIComponent(tag)}>{tag}</Link>)}</div></div> : null}
          <section className="reader-finish"><p className="reader-eyebrow">KEEP EXPLORING</p><h2>More perspectives, less noise.</h2><p>Find the next story in our article archive.</p><Link href="/blog">Explore the archive →</Link><a href="#top" className="reader-top-link">Back to top ↑</a></section>
        </div>
        <aside className="reader-related-sidebar"><p className="reader-eyebrow">CONTINUE READING</p><h2>More from Global Insight</h2>{related.map((a,i)=><Link href={"/blog/"+a.slug?.current} key={a._id}><span>{String(i+1).padStart(2,"0")}</span><strong>{a.title}</strong></Link>)}</aside>
      </div>
    </article>
    {related.length>0 && <section className="reader-related-section"><p className="reader-eyebrow">NEXT READ</p><h2>Related articles</h2><div className="magazine-grid">{related.map(article=><ArticleCard key={article._id} article={article}/>)}</div></section>}
  </main>;
}
