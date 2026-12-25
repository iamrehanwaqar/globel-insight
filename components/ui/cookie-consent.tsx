"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export const analyticsConsentKey = "gi_analytics_consent_v1";
export const analyticsConsentEvent = "gi:analytics-consent";
const openConsentEvent = "gi:open-consent";

export function CookieChoicesButton() {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(openConsentEvent))} className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-emerald-200 hover:bg-white/10">Manage analytics preferences</button>;
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const open = () => setVisible(true);
    if (localStorage.getItem(analyticsConsentKey) === null) setVisible(true);
    window.addEventListener(openConsentEvent, open);
    return () => window.removeEventListener(openConsentEvent, open);
  }, []);

  function choose(choice: "yes" | "no") {
    localStorage.setItem(analyticsConsentKey, choice);
    window.dispatchEvent(new Event(analyticsConsentEvent));
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <section aria-label="Analytics privacy choices" className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-xl border border-white/10 bg-[#0b0f19]/95 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
      <p className="font-semibold text-white">Your privacy choices</p>
      <p className="mt-1 text-sm leading-6 text-white/75">
        Essential storage keeps the website working. Optional analytics helps us understand which articles readers find useful. You can decline without losing access and change your choice in the <Link href="/privacy-policy" className="underline text-emerald-200">Privacy Policy</Link>.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("no")} className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">Essential only</button>
        <button type="button" onClick={() => choose("yes")} className="rounded-lg bg-emerald-300 px-4 py-2 text-sm font-bold text-black hover:bg-emerald-200">Allow analytics</button>
      </div>
    </section>
  );
}
