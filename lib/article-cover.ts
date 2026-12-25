// Local, license-verified contextual editorial photographs. CMS assets take priority.
export type EditorialPhoto = { src: string; alt: string; caption: string; credit: string; source?: string; license?: string; licenseUrl?: string; kind?: "illustration" };
const commons = (name: string) => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(name.replace(/ /g, "_"));
const cc = (type: string, version: string) => "https://creativecommons.org/licenses/" + type + "/" + version + "/";
const pd = "https://creativecommons.org/publicdomain/mark/1.0/";
const zero = "https://creativecommons.org/publicdomain/zero/1.0/";
const photos: Record<string, EditorialPhoto> = {
  robot: { src: "/covers/ai-revolution.jpg", alt: "Human and robotic hands reaching toward each other", caption: "Conceptual illustration of interaction between people and machines (2021), not a documentary photograph.", credit: "Mohamed Hassan", source: commons("Human-robot.jpg"), license: "CC0 1.0", licenseUrl: zero, kind: "illustration" },
  daily: { src: "/covers/ai-daily.jpg", alt: "Person using a smartphone next to a laptop at a home workspace", caption: "Everyday digital technology at a home workspace (2022). Illustrative stock photograph, not a claim that this person is using AI.", credit: "Shixart1985", source: commons("Woman using smartphone while working at home with laptop and breakfast on the desk.jpg"), license: "CC BY 2.0", licenseUrl: cc("by","2.0") },
  lab: { src: "/covers/lab.jpg", alt: "Gloved researcher working with a microscope and laboratory tubes", caption: "Laboratory researcher and microscope (2021). Illustrative stock photograph of medical research, not a demonstration of AI.", credit: "Nenad Stojkovic", source: commons("Doctor looking in the microscope.jpg"), license: "CC BY 2.0", licenseUrl: cc("by","2.0") },
  chip: { src: "/covers/chip.jpg", alt: "Three Nvidia Turing graphics processor dies", caption: "Three GPU dies from the Nvidia Turing generation (2021). Archival technology photograph, not the current chips involved in the dispute.", credit: "Fritzchens Fritz", source: commons("Turing Chips TU104 TU106 TU116 DSC08987-DSC08987 (50914109993).jpg"), license: "CC0 1.0", licenseUrl: zero },
  deepfake: { src: "/covers/deepfake.jpg", alt: "Vote Here sign outside a Minnesota polling place", caption: "A polling-place sign in Woodbury, Minnesota, during the 2020 election. Archival photograph, not a 2026 event.", credit: "Tony Webster", source: commons("Vote Here - Election Polling Place (50565230221).jpg"), license: "CC BY 2.0", licenseUrl: cc("by","2.0") },
  power: { src: "/covers/power.jpg", alt: "Rows of data center server racks", caption: "Data center server racks photographed in 2015. Archival illustration of computing infrastructure.", credit: "Carl Lender", source: commons("Datacenter Server Racks (22370909788).jpg"), license: "CC BY 2.0", licenseUrl: cc("by","2.0") },
  medicine: { src: "/covers/medicine.jpg", alt: "PET and CT diagnostic imaging equipment", caption: "PET/CT diagnostic imaging equipment. Archival photograph; this particular device is not presented as an AI system.", credit: "Hg6996", source: commons("16slicePETCT.jpg"), license: "Public domain", licenseUrl: pd },
  regulation: { src: "/covers/regulation.jpg", alt: "The European Parliament's plenary chamber in Brussels", caption: "The European Parliament's Brussels chamber in 2024. Archival photograph.", credit: "Profpcde", source: commons("European Parliament Hemicycle - Brussels 2024.jpg"), license: "CC0 1.0", licenseUrl: zero },
  phone: { src: "/covers/phone.jpg", alt: "A person scrolling through news on a smartphone", caption: "A reader scrolling through smartphone news (2015). Archival photograph of digital media use.", credit: "Japanexperterna.se", source: commons("Scrolling on phone.jpg"), license: "CC BY-SA 2.0", licenseUrl: cc("by-sa","2.0") },
  grid: { src: "/covers/grid.jpg", alt: "Electricity transmission towers at sunset", caption: "Transmission towers in Stockton, California (2016). Archival photograph of the power grid.", credit: "Eric Sonstroem", source: commons("Sunset with Power Lines (26993470630).jpg"), license: "CC BY 2.0", licenseUrl: cc("by","2.0") },
  silicon: { src: "/covers/silicon.jpg", alt: "Microscope view of a graphics processor die", caption: "A microscope photograph of an earlier Trident TGUI9400CXi graphics processor. The pattern illustrates the physical circuitry in a chip.", credit: "Pauli Rautakorpi", source: commons("Trident TGUI9400CXi die.JPG"), license: "CC BY 3.0", licenseUrl: cc("by","3.0") },
  scan: { src: "/covers/scan.jpg", alt: "Example cross-sectional CT scan of the chest", caption: "An example CT image of a chest, illustrating the type of medical imaging discussed in the article. Not an AI result or a diagnosis.", credit: "Ptrump16", source: commons("CT Scan General Illustration.jpg"), license: "Public domain (US medical imaging)", licenseUrl: pd },
  revolution: { src: "/covers/revolution.jpg", alt: "Global Insight cover for Global AI Revolution 2026", caption: "Existing Global Insight CMS cover, locally cached for reliable display.", credit: "Global Insight" },
  everyday: { src: "/covers/everyday.jpg", alt: "Global Insight cover for AI in everyday life", caption: "Existing Global Insight CMS cover, locally cached for reliable display.", credit: "Global Insight" },
};
const covers: Record<string, string> = {
  "ai-chip-standoff-us-china-processors-2026": "chip",
  "ai-deepfakes-us-midterms-2026": "deepfake",
  "ai-power-crunch-data-centers-energy-2026": "grid",
  "ai-transforming-medicine-2026": "lab",
  "the-global-race-to-regulate-ai-2026": "regulation",
  "generate": "robot",
  "how-ai-is-transforming-everyday-life-2026": "daily",
};
const cmsAssetCopies: Record<string,{slug:string;src:string}> = {
  "https://cdn.sanity.io/images/roa0vh8v/production/6aa4c45a49d8d19fa1219d75f65c28191a5f05b4-1536x1024.png": { slug:"generate", src:photos.robot.src },
  "https://cdn.sanity.io/images/roa0vh8v/production/c91b515b53593568bcde54de325ef5b9a63cbee5-1024x576.png": { slug:"how-ai-is-transforming-everyday-life-2026", src:photos.daily.src },
};
const inline: Record<string,string[]> = {
  "ai-chip-standoff-us-china-processors-2026": ["silicon"],
  "ai-deepfakes-us-midterms-2026": ["phone"],
  "ai-power-crunch-data-centers-energy-2026": ["power"],
  "ai-transforming-medicine-2026": ["scan"],
  "the-global-race-to-regulate-ai-2026": ["chip"],
  "generate": ["medicine","phone"],
  "how-ai-is-transforming-everyday-life-2026": ["phone","medicine"],
};
export function editorialCover(slug?: string): string | undefined {
  const key = slug ? covers[slug] : undefined;
  return key ? photos[key].src : undefined;
}
export function photoCredit(src?: string | null): EditorialPhoto | undefined {
  return src ? Object.values(photos).find(photo => photo.src === src) : undefined;
}
export function articleInlinePhotos(slug: string): EditorialPhoto[] {
  return (inline[slug] || []).map(key => photos[key]);
}
export function resolveArticleCover(imageUrl?: string | null, slug?: string): string | undefined {
  if (imageUrl) {
    try {
      const url = new URL(imageUrl);
      if (url.protocol === "https:") {
        const known = cmsAssetCopies[url.origin + url.pathname];
        return known && known.slug === slug ? known.src : url.href;
      }
    } catch {}
  }
  return editorialCover(slug);
}

/** Keep the original CMS copies available if one of the specific local replacements fails. */
export function articleCoverFallback(slug?: string): string | undefined {
  if (slug === "generate") return photos.revolution.src;
  if (slug === "how-ai-is-transforming-everyday-life-2026") return photos.everyday.src;
  return editorialCover(slug);
}