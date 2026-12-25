"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { analyticsConsentEvent, analyticsConsentKey } from "@/components/ui/cookie-consent";

type TrackingWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const publicRoute = (path: string) => path === "/" || /^\/(blog(?:\/[A-Za-z0-9_-]+)?|category\/[A-Za-z0-9_% -]+|daily|about|careers|contact|privacy-policy|disclaimer|terms-and-conditions)$/.test(path);

export function ReaderAnalytics({ measurementId }: { measurementId?: string }) {
  const pathname = usePathname() || "/";
  const id = /^G-[A-Z0-9]+$/.test(measurementId || "") ? measurementId : undefined;
  const [consent, setConsent] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const configured = useRef(false);
  const lastPath = useRef("");
  const allowed = consent && publicRoute(pathname);
  const active = Boolean(id && allowed);

  useEffect(() => {
    const read = () => setConsent(localStorage.getItem(analyticsConsentKey) === "yes");
    read();
    window.addEventListener(analyticsConsentEvent, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(analyticsConsentEvent, read);
      window.removeEventListener("storage", read);
    };
  }, []);

  useEffect(() => {
    if (!id) return;
    const win = window as TrackingWindow;
    (win as unknown as Record<string, unknown>)[`ga-disable-${id}`] = !active;
    if (!active) {
      if (win.gtag) win.gtag("consent", "update", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      lastPath.current = "";
      return;
    }
    if (!win.gtag) {
      win.dataLayer = win.dataLayer || [];
      win.gtag = function () { win.dataLayer!.push(arguments); };
      win.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
      win.gtag("js", new Date());
    }
    win.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    if (!configured.current) {
      win.gtag("config", id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: window.location.origin + pathname });
      configured.current = true;
    }
    if (lastPath.current !== pathname) {
      const safeReferrer = (() => { try { return document.referrer ? new URL(document.referrer).origin : ""; } catch { return ""; } })();
      win.gtag("event", "page_view", { page_location: window.location.origin + pathname, page_title: document.title, page_referrer: safeReferrer });
      lastPath.current = pathname;
    }
    setInitialized(true);
  }, [active, id, pathname]);

  useEffect(() => {
    if (!active || !/^\/blog\/[A-Za-z0-9_-]+$/.test(pathname)) return;
    const seen = new Set<number>();
    const scroll = () => {
      const article = document.querySelector("#article-content");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const progress = Math.max(0, Math.min(100, (window.innerHeight - rect.top) / Math.max(rect.height, 1) * 100));
      for (const threshold of [25, 50, 75, 90]) {
        if (progress >= threshold && !seen.has(threshold)) {
          seen.add(threshold);
          (window as TrackingWindow).gtag?.("event", "article_scroll", { percent_scrolled: threshold, article_path: pathname, page_location: window.location.origin + pathname });
        }
      }
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, [active, pathname]);

  return (
    <>
      {allowed && <Analytics beforeSend={(event) => ({ ...event, url: event.url.split("?")[0].split("#")[0] })} />}
      {id && initialized && <Script id="global-insight-google-analytics" src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />}
    </>
  );
}
