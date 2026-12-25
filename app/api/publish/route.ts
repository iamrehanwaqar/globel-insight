import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin } from "@/lib/auth";
import { writeClient } from "@/lib/sanity";

export const runtime = "nodejs";

type Block = {
  _type: "block";
  style: string;
  _key: string;
  listItem?: "bullet";
  level?: number;
  children: { _type: "span"; text: string; _key: string; marks: string[] }[];
  markDefs: unknown[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

function markdownToBlocks(markdown: string): Block[] {
  const lines = (markdown || "").split("\n");
  const blocks: Block[] = [];
  let listBuffer: string[] = [];

  const flushList = () => {
    if (!listBuffer.length) return;
    for (const item of listBuffer) blocks.push({ ...block("normal", item), listItem: "bullet", level: 1 });
    listBuffer = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushList();
      continue;
    }
    if (line.startsWith("### ")) {
      flushList();
      blocks.push(block("h3", line.slice(4)));
    } else if (line.startsWith("## ")) {
      flushList();
      blocks.push(block("h2", line.slice(3)));
    } else if (line.startsWith("> ")) {
      flushList();
      blocks.push(block("blockquote", line.slice(2)));
    } else if (line.startsWith("- ")) {
      listBuffer.push(line.slice(2));
    } else if (line.startsWith("```")) {
      flushList();
    } else {
      flushList();
      blocks.push(block("normal", line));
    }
  }
  flushList();
  return blocks;
}

function block(style: string, text: string): Block {
  const markDefs: { _type: "link"; _key: string; href: string }[] = [];
  const children: Block["children"] = [];
  const span = (value: string, marks: string[] = []) => {
    if (value) children.push({_type:"span",_key:crypto.randomUUID().slice(0,8),text:value,marks});
  };
  const token = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*/g;
  let cursor=0;
  for (const match of text.matchAll(token)) {
    const index=match.index ?? cursor;
    span(text.slice(cursor,index));
    if (match[1] && match[2]) {
      const key=crypto.randomUUID().slice(0,8);
      try {
        const url=new URL(match[2]);
        if (url.protocol!=="https:" && url.protocol!=="http:") throw new Error();
        markDefs.push({_type:"link",_key:key,href:url.href});
        span(match[1],[key]);
      } catch { span(match[1]); }
    } else if (match[3]) span(match[3],["strong"]);
    cursor=index+match[0].length;
  }
  span(text.slice(cursor));
  if (!children.length) children.push({_type:"span",_key:crypto.randomUUID().slice(0,8),text:"",marks:[]});
  return {_type:"block",style,_key:crypto.randomUUID().slice(0,8),markDefs,children};
}

async function uploadImage(dataUrl: string) {
  try {
    const match = dataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
    if (!match) return null;
    const contentType = match[1];
    const buffer = Buffer.from(match[2], "base64");
    const asset = await writeClient.assets.upload("image", buffer, {
      contentType,
      filename: `cover-${Date.now()}.${contentType.split("/")[1]}`,
    });
    return { _type: "image", asset: { _type: "reference", _ref: asset._id } };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  if (!process.env.NEXTAUTH_SECRET || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ ok: false, error: "Publishing configuration unavailable" }, { status: 503 });
  }
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(req.url).origin) return NextResponse.json({ ok: false, error: "Invalid request origin" }, { status: 403 });
  const session = await getServerSession(authOptions);
  if (!isAdmin(session)) return NextResponse.json({ ok: false, error: "Sign in as an administrator to publish" }, { status: 401 });
  if (!process.env.SANITY_WRITE_TOKEN) {
    return NextResponse.json(
      { ok: false, error: "SANITY_WRITE_TOKEN not configured" },
      { status: 500 },
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const title = String(payload.title || "").trim();
  if (!title) {
    return NextResponse.json({ ok: false, error: "Title is required" }, { status: 400 });
  }

  const status = payload.status === "published" ? "published" : "draft";
  const slug = String(payload.slug || slugify(title));
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 96) return NextResponse.json({ok:false,error:"Invalid slug"}, {status:400});

  let mainImage;
  if (payload.thumbnail && String(payload.thumbnail).startsWith("data:")) {
    mainImage = await uploadImage(String(payload.thumbnail));
  }

  const doc: Record<string, unknown> & { _type: string } = {
    _type: "post",
    title,
    slug: { _type: "slug", current: slug },
    excerpt: String(payload.excerpt || "").slice(0, 300),
    status,
    category: String(payload.category || "Global"),
    tags: String(payload.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    body: markdownToBlocks(String(payload.markdown || "")),
    featured: Boolean(payload.featured),
    seoTitle: payload.seoTitle ? String(payload.seoTitle) : undefined,
    seoDescription: payload.seoDescription ? String(payload.seoDescription) : undefined,

  };
  if (mainImage) doc.mainImage = mainImage;

  try {
    // Always use a real Sanity draft ID for private drafts. Never overwrite a
    // published record when saving a draft; authenticated publishing promotes it.
    const editor = writeClient.withConfig({ perspective: "raw" });
    type ExistingPost = { _id: string; publishedAt?: string; mainImage?: unknown; author?: unknown; categories?: unknown };
    const query = `{"live":*[_type=="post" && slug.current==$slug && !(_id in path("drafts.**"))][0]{_id,publishedAt,mainImage,author,categories},"draft":*[_type=="post" && slug.current==$slug && _id in path("drafts.**")][0]{_id,publishedAt,mainImage,author,categories}}`;
    const existing = await editor.fetch<{live: ExistingPost | null; draft: ExistingPost | null}>(query, { slug });
    const publicId = existing.live?._id || existing.draft?._id.slice("drafts.".length) || "gi-post-" + slug;
    const draftId = "drafts." + publicId;
    if (existing.draft && existing.draft._id !== draftId) {
      return NextResponse.json({ok:false,error:"Conflicting draft; resolve it in Sanity Studio"}, {status:409});
    }
    const source = existing.draft || existing.live;
    if (!mainImage && source?.mainImage) doc.mainImage = source.mainImage;
    if (source?.author) doc.author = source.author;
    if (source?.categories) doc.categories = source.categories;
    if (existing.live?.publishedAt) doc.publishedAt = existing.live.publishedAt;
    if (status === "draft") {
      const result = existing.draft
        ? await editor.patch(draftId).set(doc).commit()
        : await editor.create({_id:draftId,...doc});
      return NextResponse.json({ok:true,id:result._id,slug});
    }
    doc.publishedAt = existing.live?.publishedAt || new Date().toISOString();
    let tx = editor.transaction();
    if (existing.live) tx = tx.patch(publicId,p=>p.set(doc));
    else tx = tx.create({_id:publicId,...doc});
    if (existing.draft) tx = tx.delete(draftId);
    await tx.commit();
    return NextResponse.json({ok:true,id:publicId,slug});
  } catch (err) {
    return NextResponse.json({ ok: false, error: "Publishing failed; please check the editorial configuration." }, { status: 500 });
  }
}
