import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { PT_Mono, Inter_Tight, Fraunces } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/theme-provider";
import { BackToTop } from "@/components/back-to-top";
import { TopNav } from "@/components/top-nav";
import { EditorialFooter } from "@/components/editorial-footer";
import { MotionProvider } from "@/components/motion-provider";
import { RouteCurtain } from "@/components/route-curtain";
import { CASE_STUDIES } from "@/data/case-studies";
import { motionCssVars } from "@/motion/tokens";

const interTight = Inter_Tight({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ptMono = PT_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400"],
});

const fraunces = Fraunces({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["italic"],
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.joelakinlosotu.xyz"),
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.svg",
  },
  title: "Joel Akinlosotu — Web Developer",
  description:
    "WordPress and Next.js developer based in Lagos. Nine live projects across aviation, industrial, media, e-commerce, and architecture.",
  keywords: [
    "Joel Akinlosotu",
    "WordPress Developer",
    "Web Developer",
    "Lagos",
    "Nigeria",
    "Freelance",
    "Web Development",
    "Elementor",
    "SEO",
  ],
  authors: [{ name: "Joel Akinlosotu" }],
  openGraph: {
    title: "Joel Akinlosotu — Web Developer",
    description:
      "WordPress and Next.js developer based in Lagos. Nine live projects shipped.",
    images: [{ url: "https://www.joelakinlosotu.xyz/screenshots/elingroup.webp", width: 1200, height: 630, alt: "Joel Akinlosotu - Web Developer" }],
    type: "website",
  },

  alternates: {
    canonical: "https://www.joelakinlosotu.xyz",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const commandProjects = CASE_STUDIES.filter((cs) => cs.featured).map((cs) => ({
    slug: cs.slug,
    title: cs.title,
    industry: cs.meta.industry,
    services: cs.meta.services,
  }));

  const projectTitles: Record<string, string> = Object.fromEntries(
    CASE_STUDIES.map((cs) => [cs.slug, cs.title])
  );

  return (
    <html
      lang="en"
      className={`${interTight.variable} ${ptMono.variable} ${fraunces.variable}`}
      style={motionCssVars as CSSProperties}
      suppressHydrationWarning
    >
      <body>
        <MotionProvider>
          <TopNav projects={commandProjects} />
          <ThemeProvider>{children}</ThemeProvider>
          <Analytics />
          <SpeedInsights />
          <BackToTop />
          <EditorialFooter />
          <RouteCurtain projectTitles={projectTitles} />
        </MotionProvider>
            <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Joel Akinlosotu",
            jobTitle: "Web Developer",
            description: "WordPress and Next.js developer with 10 years of shipping. 50+ projects across aviation, industrial, media, e-commerce, and architecture.",
            url: "https://www.joelakinlosotu.xyz",
            email: "joelakinlosotu@gmail.com",
            knowsAbout: ["WordPress", "Next.js", "WooCommerce", "Elementor", "SEO", "Web Performance", "Custom Post Types", "Schema Markup", "PHP", "TypeScript", "Tailwind CSS"],
            sameAs: [
              "https://linkedin.com/in/joelakinlosotu",
              "https://github.com/Tjaiwo",
              "https://instagram.com/joelakinlosotu"
            ],
            worksFor: { "@type": "Organization", name: "Freelance" },
            address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "Nigeria" }
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "Joel Akinlosotu",
            url: "https://www.joelakinlosotu.xyz",
            description: "WordPress and Next.js developer with 10 years of shipping. 50+ projects across aviation, industrial, media, e-commerce, and architecture.",
            author: { "@type": "Person", name: "Joel Akinlosotu" },
            potentialAction: {
              "@type": "SearchAction",
              target: "https://www.joelakinlosotu.xyz?q={search_term_string}",
              "query-input": "required name=search_term_string"
            }
          })
        }}
      />

    </body>
    </html>
  );
}
