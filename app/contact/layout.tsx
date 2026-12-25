import type { Metadata } from "next";
import type { ReactNode } from "react";
export const metadata: Metadata = { title: "Contact", description: "Contact Global Insight with feedback or editorial questions.", alternates: { canonical: "/contact" } };
export default function ContactLayout({ children }: { children: ReactNode }) { return children; }
