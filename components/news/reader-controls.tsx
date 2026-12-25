"use client";
import { useEffect, useState } from "react";

type Heading = { id:string; title:string };
export function ReaderControls({headings}:{headings:Heading[]}) {
  const [progress,setProgress] = useState(0);
  const [active,setActive] = useState("");
  const [font,setFont] = useState<"small"|"normal"|"large">("normal");
  useEffect(()=>{
    const body=document.getElementById("article-content");
    if(!body) return;
    let frame=0;
    const measure=()=>{
      frame=0;
      const rect=body.getBoundingClientRect();
      const total=Math.max(1,rect.height-window.innerHeight+168);
      const next=Math.max(0,Math.min(100,Math.round((136-rect.top)/total*100)));
      setProgress(next);
      let id="";
      for(const heading of headings) {
        const el=document.getElementById(heading.id);
        if(el && el.getBoundingClientRect().top < 170) id=heading.id;
      }
      setActive(id);
    };
    const schedule=()=>{if(!frame) frame=requestAnimationFrame(measure)};
    schedule();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    return ()=>{window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);if(frame)cancelAnimationFrame(frame)};
  },[headings]);
  useEffect(()=>{
    document.getElementById("article-content")?.style.setProperty("--reader-font",font==="large"?"1.34rem":font==="small"?"1.01rem":"1.15rem");
  },[font]);
  const items = headings.map((heading,index)=><a key={heading.id} href={"#"+heading.id} aria-current={active===heading.id?"location":undefined}
    className="reader-outline-link"><span>{String(index+1).padStart(2,"0")}</span><span>{heading.title}</span></a>);
  return <div className="reader-control-panel">
    <div className="reader-progress-track" role="progressbar" aria-label="Article reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:progress+"%"}}/></div>
    <div className="reader-progress-label"><span>READING PROGRESS</span><span>{progress}%</span></div>
    <div className="reader-font-control" role="group" aria-label="Reading text size"><span>Text size</span>
      {(["small","normal","large"] as const).map((size,index)=><button key={size} type="button" aria-label={size+" text"} aria-pressed={font===size} onClick={()=>setFont(size)} style={{fontSize:(0.75+index*0.14)+"rem"}}>A</button>)}
    </div>
    {headings.length > 0 && <>
      <nav aria-label="In this article" className="reader-outline-desktop"><p className="reader-eyebrow">IN THIS ARTICLE</p>{items}</nav>
      <details className="reader-outline-mobile"><summary>Jump to a section <span>{headings.length} sections</span></summary><nav aria-label="Article sections">{items}</nav></details>
    </>}
  </div>;
}
