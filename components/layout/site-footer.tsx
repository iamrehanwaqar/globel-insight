import Link from "next/link";
import {BrandMark} from "./brand-mark";
const sections=[{title:"Explore",links:[["All stories","/blog"],["Daily briefing","/daily"],["Search","/search"],["Following","/following"]]},{title:"Global Insight",links:[["About","/about"],["Careers","/careers"],["Contact","/contact"],["Profile","/profile"],["Sign in","/login"]]},{title:"Information",links:[["Privacy","/privacy-policy"],["Terms","/terms-and-conditions"],["Disclaimer","/disclaimer"]]}];
export function SiteFooter(){
 return <footer className="gi-footer"><div className="gi-footer-inner">
  <div className="gi-footer-brand"><BrandMark footer/><p>Ideas, developments and the context that connects them. Discover a clearer view of the world.</p><Link className="gi-footer-cta" href="/blog">Explore Global Insight <span aria-hidden="true">&#8599;</span></Link></div>
  <div className="gi-footer-links">{sections.map(section=><div key={section.title}><h2>{section.title}</h2><nav aria-label={section.title}>{section.links.map(([name,url])=><Link key={url} href={url}>{name}</Link>)}</nav></div>)}</div>
  <div className="gi-footer-bottom"><span>&copy; 2026 Global Insight</span><span>Made for the curious.</span><Link href="/privacy-policy">Privacy choices &#8599;</Link></div>
 </div></footer>
}
