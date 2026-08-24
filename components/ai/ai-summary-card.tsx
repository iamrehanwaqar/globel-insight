import { NewsArticle } from "@/lib/news";

export function AiSummaryCard({ article }: { article: NewsArticle }) {
  const summary =
    article.excerpt ??
    "A concise summary of this report with the key facts and context.";

  return (
    <div className="rounded border border-emerald-300/20 bg-emerald-300/10 p-5">
      <h3 className="text-sm font-black uppercase tracking-[0.22em] text-emerald-200">In Brief</h3>
      <p className="mt-4 text-sm leading-7 text-white/66">{summary}</p>
    </div>
  );
}
