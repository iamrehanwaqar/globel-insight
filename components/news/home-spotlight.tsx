"use client";
import {useState} from "react";
import Link from "next/link";
import {CoverImage} from "./cover-image";
import {PhotoCredit} from "./photo-credit";
import type {EditorialPhoto} from "@/lib/article-cover";
export type SpotlightStory={id:string;href:string;title:string;category:string;excerpt:string;date:string;dateTime:string;author:string;image?:string;fallback?:string;photo?:EditorialPhoto};
export function HomeSpotlight({stories}:{stories:SpotlightStory[]}){
 const [active,setActive]=useState(0);
 const current=stories[active]||stories[0];
 if(!current)return null;
 const go=(direction:number)=>setActive(index=>(index+direction+stories.length)%stories.length);
 const number=(index:number)=>String(index+1).padStart(2,"0");
 return <section className="gi-spotlight" aria-label="Featured stories">
  <div className="gi-spotlight-label"><span><span className="gi-spotlight-dot"/> IN FOCUS</span><span>SELECTED STORIES &nbsp; {number(active)} / {String(stories.length).padStart(2,"0")}</span></div>
  <div className="gi-spotlight-grid">
   <div key={current.id} className="gi-spotlight-copy" aria-live="polite">
    <span className="gi-kicker">{current.category} / FEATURED</span>
    <h2><Link href={current.href}>{current.title}</Link></h2>
    {current.excerpt&&<p>{current.excerpt}</p>}
    <div className="gi-spotlight-meta"><time dateTime={current.dateTime}>{current.date}</time><span aria-hidden="true">/</span><span>{current.author}</span></div>
    <Link className="gi-solid-link" href={current.href}>Read the story <span aria-hidden="true">&#8599;</span></Link>
   </div>
   <figure className="gi-spotlight-figure" key={current.id+"-image"}>
    <Link className="gi-spotlight-image group" href={current.href} aria-label={'Read '+current.title}><CoverImage src={current.image} fallback={current.fallback} category={current.category} alt={current.photo?.alt||current.title} priority={active===0} sizes="(max-width: 840px) 100vw, 60vw" className="transition-transform duration-500 group-hover:scale-[1.025]"/><span className="gi-image-index" aria-hidden="true">{number(active)} <i/> GI / IN FOCUS</span></Link>
    {current.photo&&<figcaption><PhotoCredit photo={current.photo} compact/></figcaption>}
   </figure>
  </div>
  <div className="gi-spotlight-controls">
   <div className="gi-story-selector" role="group" aria-label="Choose featured story">{stories.map((story,index)=><button type="button" key={story.id} aria-pressed={active===index} onClick={()=>setActive(index)}><span>{number(index)}</span><strong>{story.title}</strong></button>)}</div>
   <div className="gi-spotlight-arrows"><button type="button" aria-label="Previous featured story" onClick={()=>go(-1)}>&#8592;</button><button type="button" aria-label="Next featured story" onClick={()=>go(1)}>&#8594;</button></div>
  </div>
 </section>
}
