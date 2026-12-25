import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  async headers() {
    return ["/admin", "/login", "/profile", "/dashboard", "/editor", "/publish", "/saved", "/following", "/search", "/unauthorized"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
    }));
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "ichef.bbci.co.uk" },
      { protocol: "https", hostname: "i.guim.co.uk" },
      { protocol: "https", hostname: "www.aljazeera.com" },
      { protocol: "https", hostname: "cloudfront-us-east-1.images.arcpublishing.com" },
      { protocol: "https", hostname: "media.reuters.com" },
      { protocol: "https", hostname: "dims.apnews.com" },
      { protocol: "https", hostname: "storage.googleapis.com" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "a.espncdn.com" },
      { protocol: "https", hostname: "www.espn.com" },
      { protocol: "https", hostname: "media.npr.org" },
      { protocol: "https", hostname: "npr.org" },
      { protocol: "https", hostname: "static.dw.com" },
      { protocol: "https", hostname: "image.cnbc.fm" },
      { protocol: "https", hostname: "static01.nyt.com" },
      { protocol: "https", hostname: "e3.365dm.com" },
      { protocol: "https", hostname: "api.time.com" },
      { protocol: "https", hostname: "d.newsweek.com" },
      { protocol: "https", hostname: "images.axios.com" },
      { protocol: "https", hostname: "thehill.com" },
      { protocol: "https", hostname: "www.euronews.com" },
      { protocol: "https", hostname: "eu-images.euronews.com" },
      { protocol: "https", hostname: "ichef.news" },
      { protocol: "https", hostname: "www.france24.com" },
      { protocol: "https", hostname: "s.france24.com" },
      { protocol: "https", hostname: "localhost" },
    ],
  },
};

export default nextConfig;
