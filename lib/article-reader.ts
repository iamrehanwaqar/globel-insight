import type { PortableBlock } from "./news";

/** Keep all authored text/marks and repair missing Portable Text metadata in memory.
 *  Some CMS imports supply only {text} children; PortableText otherwise hides these blocks.
 *  This never writes to the dataset.
 */
export function normalizeArticleBody(body?: PortableBlock[] | null): PortableBlock[] {
  if (!Array.isArray(body)) return [];
  return body.filter(block => block && typeof block === "object").map((block, i) => {
    const key = typeof block._key === "string" && block._key ? block._key : "article-block-" + i;
    if (block._type !== "block" || !Array.isArray(block.children)) return { ...block, _key: key };
    const raw = block as PortableBlock & {markDefs?: unknown[]};
    return {
      ...raw, _key: key, style: raw.style || "normal",
      markDefs: Array.isArray(raw.markDefs) ? raw.markDefs : [],
      children: (raw.children || []).map((child, j) => {
        const span = child as {text?: string; _type?: string; _key?: string; marks?: string[]};
        if (!span || typeof span !== "object") return { _type:"span", _key: key+"-span-"+j, text:"", marks:[] };
        if (typeof span.text !== "string" && span._type && span._type !== "span") return { ...span, _key:span._key || key+"-span-"+j };
        return { ...span, _type:span._type || "span", _key:span._key || key+"-span-"+j, text:span.text || "", marks:Array.isArray(span.marks) ? span.marks : [] };
      }),
    };
  });
}
export function blockText(block?: PortableBlock) {
  return (block?.children || []).map(child => typeof child?.text === "string" ? child.text : "").join("").trim();
}
export function articleText(body?: PortableBlock[] | null) {
  return (body || []).map(blockText).filter(Boolean).join(" ");
}
export function articleExcerpt(body?: PortableBlock[] | null, excerpt?: string | null) {
  if (excerpt?.trim() && excerpt.trim().length > 20) return excerpt.trim();
  const first = (body || []).find(block => block.style === "normal" && blockText(block).length > 70);
  return first ? blockText(first).slice(0, 240).replace(/\s+\S*$/, "") + "…" : articleText(body).slice(0, 240);
}
export type ReaderSection = { id: string; title: string; lead?: string; blocks: PortableBlock[] };
export function readerSections(body: PortableBlock[]): ReaderSection[] {
  const sections: ReaderSection[] = [];
  let current: ReaderSection = { id: "article-opening", title: "", blocks:[] };
  for (const block of body) {
    const heading = block._type === "block" && ["h1","h2","h3","h4"].includes(block.style || "") && Boolean(blockText(block));
    if (heading) {
      if (current.blocks.length) sections.push(current);
      current = { id: block._key || "section-"+sections.length, title: blockText(block), blocks: [block] };
    } else {
      current.blocks.push(block);
      if (!current.lead && block.style === "normal" && blockText(block).length > 60) {
        const full = blockText(block);
        const end = full.search(/[.!?](\s|$)/);
        const sentence = end > 25 && end < 220 ? full.slice(0,end+1) : full;
        current.lead = sentence.length <= 210 ? sentence : sentence.slice(0,205).replace(/\s+\S*$/, "")+"…";
      }
    }
  }
  if (current.blocks.length) sections.push(current);
  return sections;
}
