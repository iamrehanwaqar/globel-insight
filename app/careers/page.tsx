import type {Metadata} from "next";
import Link from "next/link";
export const metadata:Metadata={title:"Careers",description:"Career information for Global Insight.",alternates:{canonical:"/careers"},robots:{index:false,follow:true}};
export default function CareersPage(){
 return <main className="gi-public-page mx-auto max-w-4xl px-6 py-16 sm:px-8"><p className="text-sm font-black uppercase tracking-[0.3em] text-emerald-300">Careers</p><h1 className="mt-4 text-5xl font-black sm:text-6xl">Work with curiosity.</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">Global Insight does not currently have confirmed vacancies listed. For general editorial and collaboration enquiries, please use the contact page.</p><Link href="/contact" className="mt-8 inline-block rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold">Contact Global Insight</Link></main>
}
