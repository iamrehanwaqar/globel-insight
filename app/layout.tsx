import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ReaderAnalytics } from "@/components/analytics/reader-analytics";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CookieConsent } from "@/components/ui/cookie-consent";
import { AuthProvider } from "@/components/user/auth-provider";
import { PreferencesProvider } from "@/components/user/user-preferences-provider";
import { getServerPreferences } from "@/lib/preferences";
import Script from "next/script";
import "./globals.css";
import "./identity.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://globel-insight.vercel.app"),
  title: {
    default: "Global Insight | International News, Analysis and Current Affairs",
    template: "%s | Global Insight",
  },
  description:
    "Global Insight is a premium international news platform covering politics, technology, markets, AI, culture, and world affairs.",
  openGraph: {
    title: "Global Insight",
    description: "Trusted global reporting, sharp analysis, and premium current affairs coverage.",
    siteName: "Global Insight",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Global Insight",
    description: "Trusted global reporting, sharp analysis, and premium current affairs coverage.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialPreferences = await getServerPreferences();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'try { document.documentElement.classList.toggle("light", localStorage.getItem("gi-theme") === "light"); } catch (_) {}' }} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4708721614871898"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full bg-background text-foreground">
        <AuthProvider>
          <PreferencesProvider initialPreferences={initialPreferences}>
            <SiteHeader />
            {children}
            <SiteFooter />
            <CookieConsent />
          </PreferencesProvider>
        </AuthProvider>
        <ReaderAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        <Script
          src="https://www.getclinicbot.online/api/widget/loader.js?widget=cb_pub_166396c1d2239024b3c966346a087a97"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
