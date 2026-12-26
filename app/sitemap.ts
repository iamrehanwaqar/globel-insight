import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { client } from "@/lib/sanity";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Generate the XML at request time: prerendered metadata can be deployed as
  // a static file even when the underlying CMS fetch has a revalidation TTL.
  await connection();

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://globel-insight.vercel.app";
  // Fetch just the public article slugs and let upstream failures fail the
  // request instead of silently publishing a sitemap missing all articles.
  const slugs = await client.fetch<string[]>(
    `*[
      _type == "post" &&
      !(_id in path("drafts.**")) &&
      coalesce(status, "published") == "published" &&
      (!defined(publishedAt) || publishedAt <= now()) &&
      defined(slug.current)
    ].slug.current`,
    {},
    { perspective: "published", next: { revalidate: 120 } },
  );
  if (!Array.isArray(slugs)) throw new Error("Invalid published article sitemap data");

  const staticRoutes = ["", "/blog", "/about", "/contact", "/privacy-policy", "/terms-and-conditions", "/disclaimer"];

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...Array.from(new Set(slugs.filter((slug) => typeof slug === "string" && slug.length > 0))).map((slug) => ({
      url: `${baseUrl}/blog/${slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
