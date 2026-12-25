import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms and Conditions", description: "Read the terms and conditions for using Global Insight.", alternates: { canonical: "/terms-and-conditions" } };

export default function TermsPage() {
  return (
    <main className="gi-public-page mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">Legal</p>
      <h1 className="mt-4 text-5xl font-black">Terms and Conditions</h1>
      <p className="mt-4 text-sm text-white/40">Last updated: August 24, 2026</p>

      <div className="prose-news mt-10 space-y-8 text-lg leading-9 text-white/70">
        <section>
          <h2 className="text-2xl font-black text-white">1. Acceptance of Terms</h2>
          <p>
            By accessing and using Global Insight (the &quot;Site&quot;), you accept and agree to be bound by these Terms and
            Conditions. If you do not agree to these terms, please do not use the Site.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">2. Use of Content</h2>
          <p>
            Content on this Site is provided for lawful, personal, and informational purposes only. All articles,
            headlines, summaries, graphics, and design elements are protected by copyright and may not be republished,
            scraped, redistributed, or used for commercial purposes without our prior written permission. Brief
            quotations with clear attribution and a link back to the original page are permitted.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">3. Third-Party Content and Sources</h2>
          <p>
            Some stories on the Site aggregate and summarize reporting from third-party news organizations. All
            headlines and summaries are attributed to their original publishers, and we encourage readers to visit the
            original sources. Trademarks and copyrighted material remain the property of their respective owners.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">4. User Accounts</h2>
          <p>
            Certain features (such as saving stories or following topics) may require an account. You are responsible
            for maintaining the confidentiality of your account and for all activity that occurs under it. We may
            suspend or terminate accounts that violate these terms.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">5. Advertisements</h2>
          <p>
            The Site displays advertisements, including ads served by third-party networks such as Google AdSense. We
            are not responsible for the content of advertisements or the products and services they promote. Your
            interactions with advertisers are solely between you and the advertiser.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">6. Disclaimer of Warranties</h2>
          <p>
            The Site and its content are provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, express
            or implied. We do not guarantee that the Site will be uninterrupted, error-free, or free of harmful
            components.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">7. Limitation of Liability</h2>
          <p>
            To the maximum extent permitted by law, Global Insight and its operators shall not be liable for any
            indirect, incidental, consequential, or punitive damages arising from your use of, or inability to use,
            the Site or its content.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">8. Changes to These Terms</h2>
          <p>
            We may revise these Terms at any time. Changes take effect when posted on this page. Your continued use of
            the Site constitutes acceptance of the revised Terms.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">9. Contact</h2>
          <p>
            Questions about these Terms can be sent through our{" "}
            <a href="/contact" className="text-emerald-300 underline hover:text-emerald-200">contact page</a>.
          </p>
        </section>
      </div>
    </main>
  );
}
