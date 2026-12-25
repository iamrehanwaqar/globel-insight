import type { Metadata } from "next";

export const metadata: Metadata = { title: "Disclaimer", description: "Read the Global Insight information and editorial disclaimer.", alternates: { canonical: "/disclaimer" } };

export default function DisclaimerPage() {
  return (
    <main className="gi-public-page mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">Editorial notice</p>
      <h1 className="mt-4 text-5xl font-black">Disclaimer</h1>
      <p className="mt-4 text-sm text-white/40">Last updated: December 25, 2026</p>

      <div className="prose-news mt-10 space-y-8 text-lg leading-9 text-white/70">
        <section>
          <h2 className="text-2xl font-black text-white">General Information</h2>
          <p>
            Global Insight publishes news summaries, commentary, and analysis for general information purposes only.
            The information on this Site is provided in good faith, and while we make every effort to keep it accurate
            and up to date, we make no representations or warranties of any kind about the completeness, accuracy,
            reliability, or availability of the Site or the information contained on it.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">Sources and Editorial Context</h2>
          <p>Articles may discuss developments reported elsewhere and contain commentary or AI-assisted explanations. We encourage readers to consult linked original sources when provided; older coverage is being reviewed for accuracy and sourcing. Source materials remain the property of their respective rights holders.</p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">No Professional Advice</h2>
          <p>
            Nothing on this Site constitutes legal, financial, medical, investment, or other professional advice.
            Always consult a qualified professional before making decisions based on information published here.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">External Links and Advertisements</h2>
          <p>
            External links, advertisements, and third-party services displayed on the Site are governed by separate
            policies outside our control. We do not endorse and are not responsible for the content, accuracy, or
            practices of any third-party website or service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-black text-white">Errors and Corrections</h2>
          <p>
            If you believe any content on this Site is inaccurate or infringes your rights, please contact us through
            our{" "}
            <a href="/contact" className="text-emerald-300 underline hover:text-emerald-200">contact page</a> and we
            will investigate and, where appropriate, correct or remove the content promptly.
          </p>
        </section>
      </div>
    </main>
  );
}
