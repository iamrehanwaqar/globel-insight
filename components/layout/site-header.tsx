"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useEffect,useState} from "react";
import {BrandMark} from "./brand-mark";

const primary=[{label:"Home",href:"/"},{label:"Stories",href:"/blog"},{label:"Briefing",href:"/daily"},{label:"About",href:"/about"},{label:"Contact",href:"/contact"}];
const topics=[{label:"Artificial intelligence",href:"/blog?category=Artificial%20Intelligence"},{label:"Global affairs",href:"/blog?category=Global"},...["Technology","Business","Science","Politics","World","Health","Sports","Entertainment","Movies","Anime","Music"].map(label=>({label,href:"/category/"+label}))];
function Icon({name}:{name:"sun"|"moon"|"search"|"menu"|"close"|"chevron"|"profile"}) {
 const path={sun:"M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",moon:"M20.2 15.5A9 9 0 0 1 8.5 3.8 9 9 0 1 0 20.2 15.5Z",search:"m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z",menu:"M4 7h16M4 12h16M4 17h16",close:"m6 6 12 12M18 6 6 18",chevron:"m7 10 5 5 5-5",profile:"M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 20v-1a8 8 0 0 1 16 0v1"}[name];
 return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
}
export function SiteHeader(){
 const pathname=usePathname()||"/";
 const [panel,setPanel]=useState<"topics"|"search"|"menu"|null>(null);
 const [light,setLight]=useState(false);
 useEffect(()=>{try{const next=localStorage.getItem("gi-theme")==="light";setLight(next);document.documentElement.classList.toggle("light",next)}catch{}},[]);
 const changeTheme=()=>{const next=!light;setLight(next);document.documentElement.classList.toggle("light",next);try{localStorage.setItem("gi-theme",next?"light":"dark")}catch{}};
 useEffect(()=>{const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setPanel(null)};window.addEventListener("keydown",escape);return()=>window.removeEventListener("keydown",escape)},[]);
 const toggle=(next:"topics"|"search"|"menu")=>setPanel(old=>old===next?null:next);
 const current=(href:string)=>href==="/"?pathname==="/":pathname===href||pathname.startsWith(href+"/");
 return <header className="gi-header">
  <div className="gi-header-inner"><BrandMark/>
   <nav className="gi-desktop-nav" aria-label="Main navigation">{primary.map(item=><Link key={item.href} href={item.href} aria-current={current(item.href)?"page":undefined} onClick={()=>setPanel(null)}>{item.label}</Link>)}<button type="button" onClick={()=>toggle("topics")} aria-expanded={panel==="topics"} aria-controls="gi-topic-menu">Topics <Icon name="chevron"/></button></nav>
   <div className="gi-header-actions">
    <button className="gi-icon-button" type="button" aria-label="Search articles" aria-expanded={panel==="search"} aria-controls="gi-search-panel" onClick={()=>toggle("search")}><Icon name="search"/></button>
    <button className="gi-icon-button" type="button" aria-label="Toggle color mode" aria-pressed={light} title={light?"Switch to dark mode":"Switch to light mode"} onClick={changeTheme}><Icon name={light?"moon":"sun"}/></button>
    <Link href="/profile" aria-label="Your profile" className="gi-profile-link" onClick={()=>setPanel(null)}><Icon name="profile"/><span>Profile</span></Link>
    <button type="button" className="gi-icon-button gi-mobile-toggle" aria-label={panel==="menu"?"Close navigation":"Open navigation"} aria-expanded={panel==="menu"} aria-controls="gi-mobile-menu" onClick={()=>toggle("menu")}><Icon name={panel==="menu"?"close":"menu"}/></button>
   </div>
  </div>
  {panel==="topics"&&<div id="gi-topic-menu" className="gi-header-panel"><div className="gi-panel-inner"><div className="gi-panel-intro"><span>DISCOVER</span><h2>Follow your curiosity.</h2><Link href="/blog" onClick={()=>setPanel(null)}>All articles &#8599;</Link></div><nav aria-label="Topics" className="gi-topic-menu">{topics.map(item=><Link href={item.href} key={item.href} onClick={()=>setPanel(null)}>{item.label}</Link>)}</nav></div></div>}
  {panel==="search"&&<div id="gi-search-panel" className="gi-header-panel"><form className="gi-header-search" action="/blog" onSubmit={()=>setPanel(null)}><label htmlFor="gi-global-search">Search Global Insight</label><div><Icon name="search"/><input id="gi-global-search" name="q" placeholder="Try AI, energy, global affairs..." required autoFocus/><button type="submit">Search &#8594;</button></div></form></div>}
  {panel==="menu"&&<div id="gi-mobile-menu" className="gi-header-panel gi-mobile-panel"><nav aria-label="Mobile navigation">{[...primary,{label:"Profile",href:"/profile"},{label:"Follow topics",href:"/following"}].map(item=><Link key={item.href} href={item.href} onClick={()=>setPanel(null)} aria-current={current(item.href)?"page":undefined}>{item.label}<span aria-hidden="true">&#8599;</span></Link>)}</nav><p>EXPLORE TOPICS</p><div className="gi-mobile-topics">{topics.slice(0,8).map(item=><Link href={item.href} key={item.href} onClick={()=>setPanel(null)}>{item.label}</Link>)}</div></div>}
 </header>
}
