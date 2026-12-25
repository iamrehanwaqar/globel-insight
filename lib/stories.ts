import { cache } from "react";
import { getArticles } from "./news";
import { resolveArticleCover } from "./article-cover";
import { getAllSourceArticles, SourceArticle } from "./sources";

export type StoryTimelineEvent = {
  date: string;
  headline: string;
  sourceName: string;
  sourceUrl: string;
  imageUrl?: string;
};

export type StoryMedia = {
  type: "image" | "video";
  url: string;
  sourceName: string;
  sourceUrl: string;
  alt: string;
  caption?: string;
};

export type Story = {
  id: string;
  slug: string;
  headline: string;
  category: string;
  summary: string;
  lastUpdated: string;
  createdAt: string;

  whatHappened: string;
  keyFacts: { fact: string; sources: string[] }[];
  whyItMatters: string;
  outlook: string;

  agreements: string[];
  differences: { point: string; perspectives: { source: string; angle: string }[] }[];

  whatChanged?: string;

  timeline: StoryTimelineEvent[];
  sources: SourceArticle[];
  sourceCount: number;
  sourceNames: string[];

  heroImage?: string;
  heroImageSource?: string;
  heroImageCaption?: string;
  media: StoryMedia[];
};

// ── Strict stop words — only remove truly generic words ──
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "as", "is", "are", "was", "were", "be", "been",
  "will", "would", "can", "could", "may", "might", "shall", "should",
  "has", "have", "had", "do", "does", "did", "that", "this", "these",
  "those", "it", "its", "from", "than", "not", "no", "nor", "so",
  "if", "then", "else", "about", "into", "through", "during", "before",
  "after", "above", "below", "between", "under", "over", "says", "said",
  "also", "more", "some", "very", "just", "like", "been", "being",
  "their", "them", "they", "you", "your", "all", "each", "every",
  "both", "few", "most", "other", "what", "which", "who", "whom",
  "when", "where", "how", "any", "only", "own", "same", "new",
  "his", "her", "she", "him", "our", "out", "up", "down",
]);

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function extractTitleKeywords(title: string): string[] {
  return extractKeywords(title);
}

function bigrams(text: string): string[] {
  const words = extractKeywords(text);
  const result: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    result.push(`${words[i]} ${words[i + 1]}`);
  }
  return result;
}

// ── Entity-like extraction: capitalized words that appear in titles ──
// Since RSS titles often have proper nouns capitalized, we extract them
function extractEntities(text: string): string[] {
  const words = text.split(/\s+/);
  const entities: string[] = [];
  for (const word of words) {
    const clean = word.replace(/[^a-zA-Z]/g, "");
    if (clean.length > 2 && clean[0] === clean[0].toUpperCase() && clean[0] !== clean[0].toLowerCase()) {
      entities.push(clean.toLowerCase());
    }
  }
  return [...new Set(entities)];
}

function cosineSimilarity(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const freqA = new Map<string, number>();
  const freqB = new Map<string, number>();
  for (const w of a) freqA.set(w, (freqA.get(w) || 0) + 1);
  for (const w of b) freqB.set(w, (freqB.get(w) || 0) + 1);
  const allWords = new Set([...freqA.keys(), ...freqB.keys()]);
  let dot = 0, magA = 0, magB = 0;
  for (const w of allWords) {
    const va = freqA.get(w) || 0;
    const vb = freqB.get(w) || 0;
    dot += va * vb;
    magA += va * va;
    magB += vb * vb;
  }
  return dot / (Math.sqrt(magA) * Math.sqrt(magB) || 1);
}

// ── Title overlap: the strongest signal for same-event ──
function titleSimilarity(a: string, b: string): number {
  const kwA = extractTitleKeywords(a);
  const kwB = extractTitleKeywords(b);
  if (!kwA.length || !kwB.length) return 0;
  const setA = new Set(kwA);
  const setB = new Set(kwB);
  const intersection = [...setA].filter((x) => setB.has(x));
  const union = new Set([...setA, ...setB]);
  return intersection.length / (union.size || 1);
}

// ── Entity overlap ──
function entityOverlap(a: string, b: string): number {
  const entA = extractEntities(a);
  const entB = extractEntities(b);
  if (!entA.length || !entB.length) return 0;
  const setA = new Set(entA);
  const setB = new Set(entB);
  const intersection = [...setA].filter((x) => setB.has(x));
  const union = new Set([...setA, ...setB]);
  return intersection.length / (union.size || 1);
}

// ── Time proximity in hours ──
function timeDistanceHours(a: string, b: string): number {
  const tA = new Date(a).getTime();
  const tB = new Date(b).getTime();
  return Math.abs(tA - tB) / (1000 * 60 * 60);
}

// ── Content description similarity (body-level) ──
function descriptionSimilarity(a: string, b: string): number {
  const kwA = extractKeywords(a).slice(0, 15);
  const kwB = extractKeywords(b).slice(0, 15);
  return cosineSimilarity(kwA, kwB);
}

interface ClusterSignals {
  titleScore: number;
  entityScore: number;
  descriptionScore: number;
  timeDistance: number;
}

// ── STRICT multi-signal clustering ──
// Two articles merge ONLY when multiple signals agree strongly.
// False merges are worse than separate stories.
function clusterSourceArticles(articles: SourceArticle[]): SourceArticle[][] {
  const clusters: SourceArticle[][] = [];
  const clusterSignatures: {
    titles: string[];
    entities: string[];
    keywords: string[];
    descriptions: string[];
    timeRange: { earliest: number; latest: number };
  }[] = [];

  for (const article of articles) {
    let bestCluster = -1;
    let bestScore = 0;
    let bestSignals: ClusterSignals | null = null;

    const articleEntities = extractEntities(`${article.title} ${article.description}`);
    const articleTitleKws = extractTitleKeywords(article.title);
    const articleDescKws = extractKeywords(article.description).slice(0, 15);

    for (let i = 0; i < clusters.length; i++) {
      const sig = clusterSignatures[i];

      // ── TIME GATE: Articles more than 72 hours apart cannot merge ──
      const articleTime = new Date(article.publishedAt).getTime();
      if (Math.abs(articleTime - sig.timeRange.latest) / (1000 * 60 * 60) > 72) continue;
      if (Math.abs(articleTime - sig.timeRange.earliest) / (1000 * 60 * 60) > 72) continue;

      // ── Signal 1: Title similarity (strongest) ──
      let maxTitleSim = 0;
      for (const existingTitle of sig.titles) {
        const sim = titleSimilarity(article.title, existingTitle);
        if (sim > maxTitleSim) maxTitleSim = sim;
      }

      // ── Signal 2: Entity overlap (proper nouns, names) ──
      const clusterEntitySet = new Set(sig.entities);
      const sharedEntities = articleEntities.filter((e) => clusterEntitySet.has(e));
      const entityScore = sharedEntities.length /
        (new Set([...articleEntities, ...sig.entities]).size || 1);

      // ── Signal 3: Description/keyword similarity (weaker) ──
      let maxDescSim = 0;
      for (const existingDesc of sig.descriptions) {
        const sim = descriptionSimilarity(article.description, existingDesc);
        if (sim > maxDescSim) maxDescSim = sim;
      }

      // ── Signal 4: Shared specific event words in titles ──
      // If both titles share a highly specific word (not generic), that's strong evidence
      const titleKwA = new Set(extractTitleKeywords(article.title));
      const sharedTitleKws: string[] = [];
      for (const t of sig.titles) {
        for (const kw of extractTitleKeywords(t)) {
          if (titleKwA.has(kw)) sharedTitleKws.push(kw);
        }
      }
      const uniqueSharedTitleKws = [...new Set(sharedTitleKws)];
      // Filter out very generic words that appear everywhere
      const specificShared = uniqueSharedTitleKws.filter(
        (w) => !STOP_WORDS.has(w) && w.length > 3
      );

      const signals: ClusterSignals = {
        titleScore: maxTitleSim,
        entityScore,
        descriptionScore: maxDescSim,
        timeDistance: timeDistanceHours(article.publishedAt, sig.timeRange.latest.toString()),
      };

      // ── COMBINED CONFIDENCE ──
      let score = 0;

      if (signals.titleScore > 0.25) {
        // Strong title match: give high weight to title + entity
        score = signals.titleScore * 0.5 + signals.entityScore * 0.3 + signals.descriptionScore * 0.2;
        if (signals.timeDistance > 48) score *= 0.3;
      } else if (specificShared.length >= 2) {
        // Two or more shared specific words in titles — strong event signal
        // Even with moderate other scores, this is strong evidence
        score = signals.entityScore * 0.3 + signals.descriptionScore * 0.3 + signals.titleScore * 0.2 + (specificShared.length * 0.05);
        if (signals.timeDistance > 48) score *= 0.4;
      } else if (signals.entityScore > 0.15 && signals.descriptionScore > 0.15) {
        // Moderate entity + description match
        score = signals.entityScore * 0.4 + signals.descriptionScore * 0.35 + signals.titleScore * 0.25;
        if (signals.timeDistance > 24) score *= 0.4;
      } else {
        // Weak match: require very strong overlap across the board
        score = signals.titleScore * 0.3 + signals.entityScore * 0.3 + signals.descriptionScore * 0.4;
        if (signals.timeDistance > 12) score *= 0.2;
      }

      // ── STRICT THRESHOLD: 0.25 minimum to merge ──
      // High enough to prevent false merges, low enough for genuine same-event updates
      const THRESHOLD = 0.25;

      if (score > THRESHOLD && score > bestScore) {
        bestScore = score;
        bestCluster = i;
        bestSignals = signals;
      }
    }

    if (bestCluster >= 0 && bestSignals) {
      clusters[bestCluster].push(article);
      const sig = clusterSignatures[bestCluster];
      sig.titles.push(article.title);
      sig.entities.push(...articleEntities);
      sig.keywords.push(...extractKeywords(`${article.title} ${article.description}`));
      sig.descriptions.push(article.description);
      const articleTime = new Date(article.publishedAt).getTime();
      sig.timeRange.earliest = Math.min(sig.timeRange.earliest, articleTime);
      sig.timeRange.latest = Math.max(sig.timeRange.latest, articleTime);
    } else {
      const articleTime = new Date(article.publishedAt).getTime();
      clusters.push([article]);
      clusterSignatures.push({
        titles: [article.title],
        entities: articleEntities,
        keywords: extractKeywords(`${article.title} ${article.description}`),
        descriptions: [article.description],
        timeRange: { earliest: articleTime, latest: articleTime },
      });
    }
  }

  return clusters;
}

function generateStoryId(cluster: SourceArticle[]): string {
  const slugBase = cluster[0].title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  return `story-${slugBase}`;
}

function synthesizeStory(cluster: SourceArticle[]): Story {
  const sorted = [...cluster].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const oldest = sorted[sorted.length - 1];
  const newest = sorted[0];

  const slug = generateStoryId(cluster);
  const sourceNames = [...new Set(cluster.map((a) => a.sourceName))];
  const category = mostCommon(cluster.map((a) => a.category));

  const headline = generateHeadline(cluster);
  const summary = generateSummary(cluster);
  const whatHappened = generateWhatHappened(cluster);
  const keyFacts = generateKeyFacts(cluster);
  const whyItMatters = generateWhyItMatters(cluster, category);
  const outlook = generateOutlook(cluster, category);
  const agreements = generateAgreements(cluster);
  const differences = generateDifferences(cluster);
  const whatChanged = generateWhatChanged(cluster);
  const timeline = generateTimeline(sorted);

  const { heroImage, heroImageSource, heroImageCaption, media } = aggregateMedia(sorted, headline);

  return {
    id: slug,
    slug,
    headline,
    category,
    summary,
    lastUpdated: newest.publishedAt,
    createdAt: oldest.publishedAt,
    whatHappened,
    keyFacts,
    whyItMatters,
    outlook,
    agreements,
    differences,
    whatChanged,
    timeline,
    sources: sorted,
    sourceCount: sorted.length,
    sourceNames,
    heroImage,
    heroImageSource,
    heroImageCaption,
    media,
  };
}

function mostCommon(arr: string[]): string {
  const freq = new Map<string, number>();
  for (const item of arr) {
    freq.set(item, (freq.get(item) || 0) + 1);
  }
  let best = arr[0] || "Global";
  let bestCount = 0;
  for (const [item, count] of freq) {
    if (count > bestCount) {
      bestCount = count;
      best = item;
    }
  }
  return best;
}

function generateHeadline(cluster: SourceArticle[]): string {
  if (cluster.length === 1) return cluster[0].title;

  // Use the most descriptive title (longest with most unique content)
  const bestTitle = cluster.reduce((best, a) =>
    a.title.length > best.title.length ? a : best
  );
  return bestTitle.title;
}

function generateSummary(cluster: SourceArticle[]): string {
  if (cluster.length === 1) {
    return cluster[0].description || cluster[0].title;
  }
  const uniqueSources = [...new Set(cluster.map((a) => a.sourceName))];
  const descriptions = cluster
    .slice(0, 5)
    .map((a) => a.description)
    .filter((d) => d.length > 20);

  const combined = descriptions.slice(0, 3).join(" ");
  const sentences = combined.match(/[^.!?]+[.!?]+/g) || [combined];
  const uniqueSentences = [...new Set(sentences.map((s) => s.trim()))];

  const lead = uniqueSentences.slice(0, 2).join(" ");
  const sourceNote = `Coverage spans ${uniqueSources.length} source${uniqueSources.length > 1 ? "s" : ""}: ${uniqueSources.slice(0, 3).join(", ")}${uniqueSources.length > 3 ? " and others" : ""}.`;

  return `${lead} ${sourceNote}`.slice(0, 500);
}

function generateWhatHappened(cluster: SourceArticle[]): string {
  if (cluster.length === 1) {
    return cluster[0].description || cluster[0].title;
  }

  const parts: string[] = [];

  const earliest = cluster.reduce((min, a) =>
    new Date(a.publishedAt) < new Date(min.publishedAt) ? a : min
  );
  parts.push(`Initial reports from ${earliest.sourceName}: "${earliest.description.slice(0, 150)}..."`);

  if (cluster.length > 2) {
    const middle = cluster.slice(1, -1);
    parts.push(`Subsequent coverage from ${[...new Set(middle.map((a) => a.sourceName))].join(", ")} expanded on the developing story.`);
  }

  const latest = cluster.reduce((max, a) =>
    new Date(a.publishedAt) > new Date(max.publishedAt) ? a : max
  );
  if (latest !== earliest) {
    parts.push(`The latest update from ${latest.sourceName} reports: "${latest.description.slice(0, 150)}..."`);
  }

  return parts.join(" ");
}

function generateKeyFacts(cluster: SourceArticle[]): { fact: string; sources: string[] }[] {
  const facts: { fact: string; sources: string[] }[] = [];
  const usedDescriptions = new Set<string>();

  for (const article of cluster) {
    const desc = article.description.trim();
    if (desc.length < 20 || usedDescriptions.has(desc.slice(0, 50))) continue;
    usedDescriptions.add(desc.slice(0, 50));

    // Only attribute sources that are genuinely about the same specific topic
    const articleKw = extractKeywords(article.title);
    const sources = cluster
      .filter((a) => {
        const aKw = extractKeywords(a.title);
        const sim = cosineSimilarity(articleKw, aKw);
        return sim > 0.35;
      })
      .map((a) => a.sourceName);

    const uniqueSources = [...new Set(sources)];
    facts.push({
      fact: desc.slice(0, 200),
      sources: uniqueSources.length > 0 ? uniqueSources : [article.sourceName],
    });
  }

  return facts.slice(0, 8);
}

function generateWhyItMatters(cluster: SourceArticle[], category: string): string {
  const uniqueSources = [...new Set(cluster.map((a) => a.sourceName))];

  // Use a more specific significance based on actual content keywords
  const allKeywords = cluster.flatMap((a) => extractKeywords(a.title));
  const keywordFreq = new Map<string, number>();
  for (const kw of allKeywords) {
    keywordFreq.set(kw, (keywordFreq.get(kw) || 0) + 1);
  }
  const topKeywords = [...keywordFreq.entries()]
    .filter(([, count]) => count >= Math.ceil(cluster.length * 0.3))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([kw]) => kw);

  const topicPhrase = topKeywords.length > 0 ? `related to ${topKeywords.join(", ")}` : `in the ${category.toLowerCase()} sector`;

  const multiSourceNote = uniqueSources.length > 1
    ? ` The fact that ${uniqueSources.length} independent sources are covering this development underscores its significance.`
    : "";

  return `This development ${topicPhrase} has drawn attention from multiple sources.${multiSourceNote}`;
}

function generateOutlook(cluster: SourceArticle[], category: string): string {
  const uniqueSources = [...new Set(cluster.map((a) => a.sourceName))];
  return `As this story develops across ${uniqueSources.length} source${uniqueSources.length > 1 ? "s" : ""}, further updates are expected.`;
}

function generateAgreements(cluster: SourceArticle[]): string[] {
  if (cluster.length < 2) return ["Single source coverage."];

  const agreements: string[] = [];
  const uniqueSources = [...new Set(cluster.map((a) => a.sourceName))];

  if (uniqueSources.length >= 2) {
    agreements.push(`Multiple sources (${uniqueSources.join(", ")}) confirm the core facts of this story.`);
  }

  const allTitles = cluster.map((a) => a.title.toLowerCase());
  const commonWords = new Map<string, number>();
  for (const title of allTitles) {
    for (const kw of extractKeywords(title)) {
      commonWords.set(kw, (commonWords.get(kw) || 0) + 1);
    }
  }
  const sharedKeywords = [...commonWords.entries()]
    .filter(([, count]) => count >= Math.ceil(cluster.length * 0.5))
    .map(([word]) => word);

  if (sharedKeywords.length > 0) {
    agreements.push(`Sources share common focus on: ${sharedKeywords.slice(0, 4).join(", ")}.`);
  }

  return agreements;
}

function generateDifferences(cluster: SourceArticle[]): { point: string; perspectives: { source: string; angle: string }[] }[] {
  if (cluster.length < 2) return [];

  const differences: { point: string; perspectives: { source: string; angle: string }[] }[] = [];
  const uniqueSources = [...new Set(cluster.map((a) => a.sourceName))];

  if (uniqueSources.length >= 2) {
    const bySource = new Map<string, SourceArticle[]>();
    for (const a of cluster) {
      const arr = bySource.get(a.sourceName) || [];
      arr.push(a);
      bySource.set(a.sourceName, arr);
    }

    const perspectives = [...bySource.entries()].map(([name, articles]) => ({
      source: name,
      angle: articles[0].description.slice(0, 120),
    }));

    differences.push({
      point: "Coverage emphasis and framing",
      perspectives,
    });
  }

  return differences;
}

function generateWhatChanged(cluster: SourceArticle[]): string | undefined {
  if (cluster.length < 2) return undefined;

  const sorted = [...cluster].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const latest = sorted[0];
  const previous = sorted[1];

  const timeDiff = new Date(latest.publishedAt).getTime() - new Date(previous.publishedAt).getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);

  if (hoursDiff > 48) return undefined;

  return `Latest update from ${latest.sourceName} (${hoursDiff < 1 ? "recently" : `${Math.round(hoursDiff)}h ago`}): "${latest.description.slice(0, 150)}..."`;
}

function aggregateMedia(sources: SourceArticle[], storyHeadline: string): {
  heroImage?: string;
  heroImageSource?: string;
  heroImageCaption?: string;
  media: StoryMedia[];
} {
  const media: StoryMedia[] = [];
  const seenImages = new Set<string>();
  const seenVideos = new Set<string>();

  const scoredImages: { url: string; score: number; source: SourceArticle }[] = [];
  const headlineKeywords = extractTitleKeywords(storyHeadline);

  for (const source of sources) {
    if (source.imageUrl && !seenImages.has(source.imageUrl)) {
      seenImages.add(source.imageUrl);

      let score = 0;
      const sourceKeywords = extractTitleKeywords(source.title);
      const sharedKws = sourceKeywords.filter((kw) => headlineKeywords.includes(kw));
      score += sharedKws.length * 3;

      const sourceDescKws = extractKeywords(source.description).slice(0, 10);
      const sharedDescKws = sourceDescKws.filter((kw) => headlineKeywords.includes(kw));
      score += sharedDescKws.length * 1.5;

      const url = source.imageUrl.toLowerCase();
      if (url.includes("1280") || url.includes("1920") || url.includes("1080") || url.includes("hd") || url.includes("large") || url.includes("full")) score += 3;
      if (url.includes("thumb") || url.includes("small") || url.includes("icon") || url.includes("avatar") || url.includes("logo") || url.includes("48") || url.includes("72")) score -= 5;

      if (url.endsWith(".jpg") || url.endsWith(".jpeg") || url.endsWith(".png") || url.endsWith(".webp")) score += 1;

      scoredImages.push({ url: source.imageUrl, score, source });

      media.push({
        type: "image",
        url: source.imageUrl,
        sourceName: source.sourceName,
        sourceUrl: source.sourceUrl,
        alt: source.title,
        caption: `${source.title} — ${source.sourceName}`,
      });
    }

    if (source.videoUrl && !seenVideos.has(source.videoUrl)) {
      seenVideos.add(source.videoUrl);
      media.push({
        type: "video",
        url: source.videoUrl,
        sourceName: source.sourceName,
        sourceUrl: source.sourceUrl,
        alt: source.title,
        caption: `${source.title} — ${source.sourceName}`,
      });
    }
  }

  scoredImages.sort((a, b) => b.score - a.score);
  const bestImage = scoredImages[0];

  return {
    heroImage: bestImage?.url,
    heroImageSource: bestImage?.source.sourceName,
    heroImageCaption: bestImage ? `${bestImage.source.title} — ${bestImage.source.sourceName}` : undefined,
    media,
  };
}

function generateTimeline(sorted: SourceArticle[]): StoryTimelineEvent[] {
  return sorted.map((a) => ({
    date: a.publishedAt,
    headline: a.title,
    sourceName: a.sourceName,
    sourceUrl: a.sourceUrl,
    imageUrl: a.imageUrl,
  }));
}

export const getStories = cache(async (): Promise<Story[]> => {
  const sanityArticles = await getArticles();

  if (!sanityArticles || sanityArticles.length === 0) {
    return [];
  }

  const allSources: SourceArticle[] = sanityArticles.map((article) => ({
    id: article._id,
    sourceName: "Global Insight",
    sourceUrl: `https://globel-insight.vercel.app/blog/${article.slug?.current || article._id}`,
    sourceDomain: "globel-insight.vercel.app",
    title: article.title || "Global Insight",
    description: article.excerpt || "",
    content: article.excerpt || "",
    publishedAt: article.publishedAt || article._createdAt || new Date().toISOString(),
    fetchedAt: new Date().toISOString(),
    category: article.category || "Global",
    tags: article.tags || [],
    imageUrl: resolveArticleCover(article.imageUrl, article.slug?.current),
  }));

  if (allSources.length === 0) {
    return [];
  }

  // Each article is its own story - no clustering needed since these are original content
  const stories = allSources.map((source) => ({
    id: source.id,
    slug: `article-${source.id}`,
    headline: source.title,
    category: source.category,
    summary: source.description || source.title,
    lastUpdated: source.publishedAt,
    createdAt: source.publishedAt,
    whatHappened: source.content || source.description || "Original report from Global Insight",
    keyFacts: [],
    whyItMatters: "Original reporting from Global Insight's team of analysts.",
    outlook: "Further updates will be provided as the story develops.",
    agreements: ["Original reporting"],
    differences: [],
    whatChanged: undefined,
    timeline: [],
    sources: [source],
    sourceCount: 1,
    sourceNames: [source.sourceName],
    heroImage: source.imageUrl,
    heroImageSource: source.imageUrl ? source.sourceName : undefined,
    heroImageCaption: source.imageUrl?.startsWith("/covers/") ? "Contextual editorial photo" : undefined,
    media: [],
  }));

  stories.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());

  return stories;
});

export const getStory = cache(async (slug: string): Promise<Story | null> => {
  const stories = await getStories();
  return stories.find((s) => s.slug === slug) || null;
});

export const searchStories = cache(async (query: string): Promise<Story[]> => {
  const stories = await getStories();
  if (!query) return stories;

  const lowerQuery = query.toLowerCase();
  return stories.filter(
    (s) =>
      s.headline.toLowerCase().includes(lowerQuery) ||
      s.summary.toLowerCase().includes(lowerQuery) ||
      s.category.toLowerCase().includes(lowerQuery) ||
      s.sourceNames.some((name) => name.toLowerCase().includes(lowerQuery)) ||
      s.sources.some((src) => src.tags?.some((tag) => tag.toLowerCase().includes(lowerQuery)))
  );
});

export const getPersonalizedBriefing = cache(async (followedTopics: string[]): Promise<Story[]> => {
  const stories = await getStories();

  if (!followedTopics || followedTopics.length === 0) {
    return stories.slice(0, 5);
  }

  const lowerFollowed = followedTopics.map((t) => t.toLowerCase());
  const personalizedStories = stories.filter((s) =>
    lowerFollowed.some(
      (t) =>
        s.category.toLowerCase() === t ||
        s.sourceNames.some((name) => name.toLowerCase().includes(t)) ||
        s.headline.toLowerCase().includes(t)
    )
  );

  const topGlobal = stories.filter((s) => !personalizedStories.includes(s)).slice(0, 2);

  const briefing = [...personalizedStories.slice(0, 3), ...topGlobal];
  return briefing.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
});

export const getEntityData = cache(async (type: string, slug: string): Promise<{
  name: string;
  type: string;
  overview: string;
  relatedStories: Story[];
} | null> => {
  const stories = await getStories();
  const decodedSlug = decodeURIComponent(slug).replace(/-/g, " ");

  const relatedStories = stories.filter((s) => {
    const isTopicMatch = type === "topic" && s.category.toLowerCase() === decodedSlug.toLowerCase();
    const isTagMatch = s.sources.some((src) =>
      src.tags?.some((tag) => tag.toLowerCase() === decodedSlug.toLowerCase())
    );
    const isHeadlineMatch = s.headline.toLowerCase().includes(decodedSlug.toLowerCase());
    return isTopicMatch || isTagMatch || isHeadlineMatch;
  });

  if (relatedStories.length === 0 && type !== "topic") return null;

  return {
    name: decodedSlug
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" "),
    type,
    overview: `This entity is tracked across ${relatedStories.length} story clusters in our intelligence database. Coverage includes ${relatedStories.slice(0, 2).map((s) => `"${s.headline}"`).join(" and ")}.`,
    relatedStories,
  };
});
