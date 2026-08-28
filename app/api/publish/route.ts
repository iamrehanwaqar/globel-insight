import { NextResponse } from "next/server";
import { writeClient } from "@/lib/sanity";

export const runtime = "nodejs";

type Block = {
  _type: "block";
  style: string;
  _key: string;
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
    blocks.push({
      _type: "block",
      style: "normal",
      _key: crypto.randomUUID().slice(0, 8),
      markDefs: [],
      children: [
        {
          _type: "span",
          _key: crypto.randomUUID().slice(0, 8),
          text: "• " + listBuffer.join("\n• "),
          marks: [],
        },
      ],
    });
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
  return {
    _type: "block",
    style,
    _key: crypto.randomUUID().slice(0, 8),
    markDefs: [],
    children: [
      { _type: "span", _key: crypto.randomUUID().slice(0, 8), text, marks: [] },
    ],
  };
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

  const status = payload.status === "draft" ? "draft" : "published";
  const slug = String(payload.slug || slugify(title));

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
    publishedAt: new Date().toISOString(),
  };
  if (mainImage) doc.mainImage = mainImage;

  try {
    const query = `*[_type == "post" && slug.current == $slug][0]._id`;
    const existingId = await writeClient.fetch<string | undefined>(query, { slug });
    const result = existingId
      ? await writeClient.patch(existingId).set(doc).commit()
      : await writeClient.create(doc);
    return NextResponse.json({ ok: true, id: result._id, slug });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sanity write failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
