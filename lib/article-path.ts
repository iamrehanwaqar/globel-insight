import type { Story } from "./stories";

// A synthetic one-source story must open its original article, not a duplicate briefing.
export function originalArticlePath(story: Story): string | undefined {
  if (story.sourceCount !== 1 || story.sources.length !== 1 || !story.slug.startsWith("article-")) return;
  const source = story.sources[0];
  if (source.sourceName !== "Global Insight") return;
  try {
    const url = new URL(source.sourceUrl);
    if (url.origin === "https://globel-insight.vercel.app" && /^\/blog\/[A-Za-z0-9_-]+$/.test(url.pathname)) return url.pathname;
  } catch {}
}
