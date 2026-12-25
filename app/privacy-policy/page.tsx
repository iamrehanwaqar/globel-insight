import type { Metadata } from "next";
import { CookieChoicesButton } from "@/components/ui/cookie-consent";

export const metadata: Metadata = { title: "Privacy Policy", description: "Read the Global Insight privacy policy.", alternates: { canonical: "/privacy-policy" } };

export default function PrivacyPolicyPage() {
  return (
    <main className="gi-public-page mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">Legal</p>
      <h1 className="mt-4 text-5xl font-black">Privacy Policy</h1>
      <p className="mt-4 text-sm text-white/40">Last updated: December 25, 2026</p>

      <div className="prose-news mt-10 space-y-8 text-lg leading-9 text-white/70">
        <section>
          <h2 className="text-2xl font-black text-white">1. Introduction</h2>
          <p>
            Global Insight (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) operates the website globel-insight.vercel.app (the
            &quot;Site&quot;). We respect your privacy and are committed to protecting your personal information. This
            policy explains what information we collect, how we use it, and the choices you have.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">2. Information We Collect</h2>
          <p>
            We collect limited information necessary to operate and improve the Site, including:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Usage data collected automatically, such as browser type, device type, pages visited, and time spent on the Site.</li>
            <li>Cookie and similar tracking data (see section 4).</li>
            <li>Information you voluntarily provide, such as your email address when you contact us or create an account.</li>
            <li>Authentication data (such as your Google account identifier) if you sign in, used solely to provide account features.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">3. How We Use Your Information</h2>
          <ul className="list-disc space-y-2 pl-6">
            <li>To operate, maintain, and improve the Site and its content.</li>
            <li>To analyze usage trends and measure Site performance.</li>
            <li>To personalize content and display advertising.</li>
            <li>To respond to your inquiries and provide support.</li>
            <li>To comply with legal obligations.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">4. Cookies</h2>
          <p>
            We use cookies and similar technologies (such as local storage) to remember your preferences, keep you
            signed in, and, if you allow analytics, understand how the Site is used. You can control or delete cookies through your browser
            settings. Declining optional analytics does not affect access to articles.</p>
          <p>Optional Google Analytics measures public article visits and reading engagement, with advertising personalization disabled. We do not send account identifiers or search queries via our manual page-view tracking. You can change your choice at any time.</p>
          <CookieChoicesButton />
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">5. Google AdSense and Advertising</h2>
          <p>
            Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this and
            other websites. Google&rsquo;s use of advertising cookies (including the DoubleClick DART cookie) enables it and
            its partners to serve ads to you based on your visit to our Site and/or other sites on the Internet.
          </p>
          <p>
            You may opt out of personalized advertising by visiting{" "}
            <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-emerald-300 underline hover:text-emerald-200">
              Google Ads Settings
            </a>{" "}
            or opt out of third-party vendor cookies for personalized advertising at{" "}
            <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-emerald-300 underline hover:text-emerald-200">
              www.aboutads.info
            </a>
            . For more information about how Google uses data when you use our partners&rsquo; sites or apps, see{" "}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-emerald-300 underline hover:text-emerald-200">
              Google&rsquo;s Privacy &amp; Terms
            </a>{" "}
            and{" "}
            <a href="https://support.google.com/adsense/answer/1348695" target="_blank" rel="noopener noreferrer" className="text-emerald-300 underline hover:text-emerald-200">
              Google&rsquo;s advertising policies
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">6. Third-Party Services</h2>
          <p>
            We use third-party services that may collect information, including analytics providers (such as Vercel
            Analytics and, when configured and consented to, Google Analytics) and authentication providers (Google). These services are governed by their own privacy
            policies. We do not sell your personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">7. Your Rights (GDPR / CCPA)</h2>
          <p>
            Depending on your location, you may have the right to access, correct, or delete the personal information
            we hold about you, to object to or restrict certain processing, and to withdraw consent. To exercise any
            of these rights, contact us using the details in section 9. We will respond within the timeframe required
            by applicable law.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">8. Data Security and Retention</h2>
          <p>
            We take reasonable technical and organizational measures to protect your information. We retain personal
            data only as long as necessary for the purposes described in this policy or as required by law.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">9. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy or how we handle your data, please contact us through our{" "}
            <a href="/contact" className="text-emerald-300 underline hover:text-emerald-200">contact page</a>.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">10. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated
            revision date. Continued use of the Site after changes constitutes acceptance of the updated policy.
          </p>
        </section>
      </div>
    </main>
  );
}
