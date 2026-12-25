import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText } from "next-sanity";
import { AiSummaryCard } from "@/components/ai/ai-summary-card";
import { AdSlot } from "@/components/news/ad-slot";
import { ArticleCard } from "@/components/news/article-card";
import { UserActions } from "@/components/user/user-actions";
import { formatDate, getArticle, getArticleDate, getArticles, readingTime } from "@/lib/news";
import { urlFor } from "@/lib/sanity";
import { editorialCover } from "@/lib/article-cover";
import { CategoryFallback } from "@/components/news/category-fallback";

type Props = { params: Promise<{ slug: string }> };
type PortableBlockProps = {
  children?: ReactNode;
  value?: { _key?: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) return { title: "Article not found", robots: { index: false, follow: true } };
  const title = post.seoTitle || post.title || "Global Insight article";
  const description = post.seoDescription || post.excerpt || "Global Insight news and analysis.";
  const image = resolveDetailImage(post);
  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: getArticleDate(post),
      images: image ? [{ url: image, alt: title }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description, images: image ? [image] : undefined },
  };
}

function resolveDetailImage(post: { imageUrl?: string | null; mainImage?: unknown; category?: string; slug?: { current: string } }) {
  if (post.imageUrl && post.imageUrl.startsWith("http")) return post.imageUrl;
  if (post.mainImage) {
    try {
      const url = urlFor(post.mainImage).width(1400).height(780).url();
      if (url && url.startsWith("http")) return url;
    } catch {}
  }
  return editorialCover(post.slug?.current) || null;
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getArticle(slug);
  if (!post) notFound();

  const allArticles = await getArticles();
  const related = allArticles.filter((article) => article._id !== post._id && article.category === post.category).slice(0, 3);
  const title = post.title || "Global Insight article";
  const category = post.category || "Global";
  const image = resolveDetailImage(post);
  const hasBody = Array.isArray(post.body) && post.body.length > 0;
  const shareUrl = encodeURIComponent(new URL(`/blog/${slug}`, process.env.NEXT_PUBLIC_SITE_URL || "https://globel-insight.vercel.app").href);
  const shareTitle = encodeURIComponent(title);
  const shareLinks = [{ label: "X", href: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}` }, { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}` }, { label: "Email", href: `mailto:?subject=${shareTitle}&body=${shareUrl}` }];

  const headings = hasBody
    ? post.body!.filter((block) => block._type === "block" && ["h2", "h3"].includes(block.style ?? "")).map((block) => ({
        id: block._key,
        text: block.children?.map((child: { text?: string }) => child.text).join("") ?? "",
      }))
    : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title,
    description: post.excerpt || "Global Insight news and analysis.",
    datePublished: getArticleDate(post),
    author: post.author?.name ? { "@type": "Person", name: post.author.name } : { "@type": "Organization", name: "Global Insight Desk" },
    ...(image ? { image: [new URL(image, process.env.NEXT_PUBLIC_SITE_URL || "https://globel-insight.vercel.app").href] } : {}),
    mainEntityOfPage: new URL(`/blog/${slug}`, process.env.NEXT_PUBLIC_SITE_URL || "https://globel-insight.vercel.app").href,
    publisher: { "@type": "Organization", name: "Global Insight" },
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\u005cu003c") }} />
      <article className="border-b border-white/10">
        <header className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <Link href={`/blog?category=${encodeURIComponent(category)}`} className="text-sm font-black uppercase tracking-[0.25em] text-emerald-300">
            {category}
          </Link>
          <h1 className="mt-5 text-4xl font-black leading-tight tracking-normal sm:text-6xl">{title}</h1>
          {post.excerpt && <p className="mt-6 max-w-3xl text-xl leading-8 text-white/60">{post.excerpt}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-white/45">
            <span>{post.author?.name ?? "Global Insight Desk"}</span>
            <span>{formatDate(getArticleDate(post))}</span>
            <span>{readingTime(post.body, post.excerpt)} min read</span>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="relative aspect-[16/8] overflow-hidden rounded border border-white/10 bg-white/[0.04]">
            {image ? (
              <Image src={image} alt={title} fill priority sizes="100vw" className="object-cover" />
            ) : (
              <CategoryFallback category={category} />
            )}
          </div>
          {image?.startsWith("/covers/") && <p className="mt-2 text-xs text-white/60">Global Insight editorial illustration</p>}
        </div>

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,760px)_260px] xl:grid-cols-[180px_minmax(0,760px)_240px]">
          <aside className="hidden xl:block">
            <div className="sticky top-28">
              <h2 className="text-xs font-black uppercase tracking-[0.24em] text-white/35">In this story</h2>
              <div className="mt-4 grid gap-3 text-sm text-white/55">
                {headings.length ? headings.map((heading) => <a key={heading.id} href={`#${heading.id}`} className="hover:text-white">{heading.text}</a>) : <span>Analysis and context</span>}
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-8 flex flex-wrap gap-3">
              {shareLinks.map((item) => (
                <a key={item.label} href={item.href} className="rounded border border-white/10 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-white/80 hover:bg-white/10 hover:text-white">
                  Share {item.label}
                </a>
              ))}
            </div>
            <div className="mb-8">
              <UserActions articleSlug={slug} articleTitle={title} />
            </div>

            {/* Full article body */}
            <div className="prose-news text-[1.075rem] sm:text-lg leading-8 sm:leading-9 text-white/85 break-words">
              {hasBody ? (
                <PortableText
                  value={post.body!}
                  components={{
                    block: {
                      h2: ({ children, value }: PortableBlockProps) => <h2 id={value?._key} className="text-3xl">{children}</h2>,
                      h3: ({ children, value }: PortableBlockProps) => <h3 id={value?._key} className="text-2xl">{children}</h3>,
                    },
                  }}
                />
              ) : (
                <div>
                  {post.excerpt && (
                    <div className="space-y-6">
                      <p className="text-xl leading-9 text-white/80">{post.excerpt}</p>
                      <div className="border-t border-white/10 pt-8">
                        <p className="text-sm text-white/40">
                          This is a brief summary. See our latest coverage below for related reporting and analysis.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Summary notice for articles without full body */}
            {!hasBody && post.excerpt && (
              <div className="mt-10 rounded-lg border border-white/15 bg-white/[0.04] p-6">
                <h3 className="text-lg font-black text-white">About this summary</h3>
                <p className="mt-2 text-sm text-white/55">
                  This is a brief summary of the report. Explore our latest coverage for the full story and related analysis.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/blog"
                    className="rounded bg-emerald-500 px-5 py-2.5 text-sm font-black uppercase tracking-wider text-white hover:bg-emerald-400 transition"
                  >
                    Browse more articles
                  </Link>
                  <Link
                    href="/search"
                    className="rounded border border-white/15 px-5 py-2.5 text-sm font-black uppercase tracking-wider text-white/70 hover:bg-white/10 transition"
                  >
                    Search all stories
                  </Link>
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-5">
            <AdSlot label="Article advertisement" />
            <AiSummaryCard article={post} />
            <div className="rounded border border-white/10 bg-white/[0.045] p-5">
              <h2 className="text-sm font-black uppercase tracking-[0.22em] text-white/45">Tags</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {(post.tags ?? []).map((tag) => <span key={tag} className="rounded border border-white/10 px-3 py-2 text-xs text-white/60">{tag}</span>)}
              </div>
            </div>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h2 className="mb-6 text-3xl font-black">Related Articles</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((article) => <ArticleCard key={article._id} article={article} />)}
          </div>
        </section>
      )}
    </main>
  );
}
