// Original editorial illustrations used only when a CMS cover is absent.
const covers: Record<string, string> = {
  "ai-chip-standoff-us-china-processors-2026": "chip",
  "ai-deepfakes-us-midterms-2026": "deepfake",
  "ai-power-crunch-data-centers-energy-2026": "power",
  "ai-transforming-medicine-2026": "medicine",
  "the-global-race-to-regulate-ai-2026": "regulation",
};

export function editorialCover(slug?: string): string | undefined {
  const cover = slug ? covers[slug] : undefined;
  return cover ? "/covers/" + cover + ".svg" : undefined;
}
