import type {Metadata} from "next";
import Link from "next/link";
export const metadata:Metadata={title:"About Global Insight",description:"Learn about Global Insight’s editorial focus, sourcing and corrections.",alternates:{canonical:"/about"}};
export default function AboutPage(){
 return <main className="gi-public-page mx-auto max-w-4xl px-6 py-16 sm:px-8">
  <p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">About the publication</p>
  <h1 className="mt-4 text-5xl font-black leading-tight sm:text-6xl">A clearer view of a changing world.</h1>
  <div className="prose-news mt-10 text-lg leading-8 text-white/75">
   <p>Global Insight is an editorial website focused on explaining developments in artificial intelligence, technology, public affairs and culture. Our aim is to help curious readers understand what happened, what the evidence supports, and why it matters.</p>
   <h2>How we approach stories</h2>
   <p>We aim to publish original explanations and analysis rather than simply repackage headlines. Our developing editorial process prioritizes primary sources, clearly dated information, relevant licensed or original media, and a distinction between verified reporting and commentary. Older articles are being reviewed as part of that process.</p>
   <h2>AI-assisted editorial work</h2>
   <p>We use AI tools to assist research, drafting and presentation. AI-generated material can contain errors, so readers should consult linked original sources and treat analysis as interpretation rather than a substitute for professional advice. We do not claim to have tested a product or watched a film unless the article explicitly documents that experience.</p>
   <h2>Corrections and feedback</h2>
   <p>If a date, claim, source or image credit appears incorrect, please use our <Link href="/contact">contact page</Link> to send the article link and the detail in question. We aim to review and correct significant errors when identified.</p>
   <Link href="/blog" className="inline-block rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold !no-underline">Explore the stories</Link>
  </div>
 </main>
}
