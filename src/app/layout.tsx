import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Anton, Noto_Sans_JP, PT_Mono, Inter_Tight, Fraunces } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ThemeProvider } from "@/components/theme-provider";
import { BackToTop } from "@/components/back-to-top";
import { TopNav } from "@/components/top-nav";
import { EditorialFooter } from "@/components/editorial-footer";
import { MotionProvider } from "@/components/motion-provider";
import { RouteCurtain } from "@/components/route-curtain";
import { NinjaPreloader } from "@/components/ninja-preloader";
import { SamuraiAvatar } from "@/components/samurai-avatar";
import { CASE_STUDIES } from "@/data/case-studies";
import { motionCssVars } from "@/motion/tokens";
import { JsonLd } from "@/components/json-ld";
import {
  AUTHOR_NAME,
  CORE_KEYWORDS,
  PERSON_ID,
  SAME_AS,
  SERVICE_ID,
  SERVICE_OFFERINGS,
  SITE_URL,
  STUDIO_NAME,
  WEBSITE_ID,
} from "@/lib/seo";

const anton = Anton({
  variable: "--font-manga-heading",
  subsets: ["latin"],
  weight: ["400"],
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-manga-jp",
  subsets: ["latin"],
  weight: ["700", "900"],
  preload: false,
  display: "swap",
});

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

const rootTitle = "Joel Akinlosotu — Web Developer & Designer in Lagos";
const rootDescription =
  "Lagos-based web developer Joel Akinlosotu builds custom Next.js & WordPress sites (10+ yrs, 50+ launches, 95% retention). Explore 9 live case studies.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: "/icon.svg",
    apple: "/apple-icon.svg",
  },
  title: rootTitle,
  description: rootDescription,
  keywords: CORE_KEYWORDS,
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  creator: AUTHOR_NAME,
  publisher: STUDIO_NAME,
  openGraph: {
    title: rootTitle,
    description: rootDescription,
    url: SITE_URL,
    siteName: STUDIO_NAME,
    images: [
      {
        url: `${SITE_URL}/og/home.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: rootTitle,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: rootTitle,
    description: rootDescription,
    images: [`${SITE_URL}/og/home.png`],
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
      className={`${anton.variable} ${notoSansJp.variable} ${interTight.variable} ${ptMono.variable} ${fraunces.variable}`}
      style={motionCssVars as CSSProperties}
      suppressHydrationWarning
    >
      <body>
        <NinjaPreloader />
        <MotionProvider>
          <TopNav projects={commandProjects} />
          <ThemeProvider>{children}</ThemeProvider>
          <Analytics />
          <SpeedInsights />
          <BackToTop />
          <EditorialFooter />
          <RouteCurtain projectTitles={projectTitles} />
        </MotionProvider>
        <SamuraiAvatar />
      <JsonLd
        schema={{
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": PERSON_ID,
          name: AUTHOR_NAME,
          jobTitle: "Web Developer & Designer",
          description: rootDescription,
          url: SITE_URL,
          image: `${SITE_URL}/joel-photo.jpg`,
          email: "hello@joelakinlosotu.xyz",
          knowsAbout: [
            "Next.js",
            "WordPress",
            "Headless CMS",
            "Design Systems",
            "Motion Design",
            "Web Performance",
            "TypeScript",
            "E-commerce",
            "Editorial Design",
            "Real Estate",
            "Legal",
            "Hospitality",
            "Aviation",
            "Industrial",
            "Media",
            "Architecture",
            "Photography",
            "Energy",
            "Mining",
            "Construction",
            "Luxury Goods",
            "Corporate",
          ],
          sameAs: SAME_AS,
          worksFor: {
            "@type": "Organization",
            name: STUDIO_NAME,
            url: SITE_URL,
          },
          address: {
            "@type": "PostalAddress",
            addressLocality: "Lagos",
            addressCountry: "NG",
          },
        }}
      />
      <JsonLd
        schema={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": WEBSITE_ID,
          name: STUDIO_NAME,
          url: SITE_URL,
          inLanguage: "en",
          author: { "@id": PERSON_ID },
          publisher: { "@id": PERSON_ID },
        }}
      />
      <JsonLd
        schema={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": SERVICE_ID,
          name: STUDIO_NAME,
          description: rootDescription,
          url: SITE_URL,
          image: `${SITE_URL}/og/home.png`,
          email: "hello@joelakinlosotu.xyz",
          founder: { "@id": PERSON_ID },
          address: {
            "@type": "PostalAddress",
            addressLocality: "Lagos",
            addressCountry: "NG",
          },
          areaServed: [
            "Lagos",
            "Nigeria",
            "United Kingdom",
            "Europe",
            "United States",
            "Worldwide",
          ],
          sameAs: SAME_AS,
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Web Engineering & Design Services",
            itemListElement: SERVICE_OFFERINGS.map((offer) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: offer.name,
                description: offer.description,
              },
            })),
          },
        }}
      />

    </body>
    </html>
  );
}
