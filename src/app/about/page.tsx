import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CharacterCard } from "@/components/character-card";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";
import { IndustriesMarquee } from "@/components/industries-marquee";
import { JsonLd } from "@/components/json-ld";
import {
  AUTHOR_NAME,
  PERSON_ID,
  SITE_URL,
  buildBreadcrumb,
} from "@/lib/seo";

const aboutTitle = "About Joel Akinlosotu — Web Developer & Digital Studio";
const aboutDescription =
  "Meet Joel Akinlosotu, a Lagos-based web developer and designer with 10 years of experience and 50+ shipped WordPress and Next.js sites. Read bio and skills.";

export const metadata: Metadata = {
  title: aboutTitle,
  description: aboutDescription,
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: aboutTitle,
    description: aboutDescription,
    url: `${SITE_URL}/about`,
    type: "profile",
    images: [
      {
        url: `${SITE_URL}/og/about.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "About Joel Akinlosotu — Web Developer & Digital Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: aboutTitle,
    description: aboutDescription,
    images: [`${SITE_URL}/og/about.png`],
  },
};

const profilePageSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/about#profilepage`,
  url: `${SITE_URL}/about`,
  name: aboutTitle,
  description: aboutDescription,
  inLanguage: "en",
  mainEntity: {
    "@id": PERSON_ID,
  },
};

const aboutBreadcrumbSchema = buildBreadcrumb([
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
]);

const EXPERIENCE = [
  {
    company: "Freelance",
    role: "Web Developer & Designer",
    period: "Apr 2016 — Present",
    location: "Lagos, NG",
    description:
      "Designed, developed, and maintained custom WordPress and Next.js websites for clients across e-commerce, education, real estate, and personal branding. Built themes and plugins, integrated WooCommerce, Elementor, ACF, Mailchimp, and payment gateways.",
    achievements: [
      "Completed 50+ freelance projects with a 95% client satisfaction rate",
      "Developed an LMS for a web3 brand that reached 20k+ unique visitors within 2 weeks of launch",
      "Reduced website load time by up to 60% through performance optimization",
    ],
  },
  {
    company: "Digisplash",
    role: "Web Developer",
    period: "Jan 2024 — Mar 2025",
    location: "Lagos, NG",
    description:
      "Collaborated with product designers to implement client websites, build custom features and themes, execute technical SEO, prepare proposals, and deliver ongoing technical support.",
    achievements: [
      "Shipped featured platforms including Elin Group, Elin Air, Mediapool, and Clayton Prints",
      "Partnered with designer Mayowa Oduntan on multiple full-scale redesigns",
    ],
  },
  {
    company: "Lustre Africa",
    role: "Website Administrator",
    period: "Sep 2019 — Dec 2023",
    location: "Lagos, NG",
    description:
      "Managed and maintained the Lustre Africa web platform, overseeing content updates, uptime monitoring, security hardening, and technical support across a four-year tenure.",
    achievements: [
      "Maintained high uptime and consistent load performance across four years",
      "Implemented recurring security patches and proactive maintenance workflows",
    ],
  },
];

const SKILLS = {
  Core: ["WordPress", "Elementor", "WooCommerce", "ACF", "PHP", "MySQL", "Rank Math"],
  Frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS", "HTML / CSS / JS"],
  Design: ["Figma", "Adobe XD", "Canva", "PSD"],
  Practice: [
    "SEO",
    "Responsive Design",
    "Performance Optimization",
    "Website Maintenance",
    "Troubleshooting",
    "User Research",
    "Usability Testing",
  ],
};

export default function AboutPage() {
  return (
    <main className="pt-[68px] md:pt-[76px]">
      <JsonLd schema={profilePageSchema} />
      <JsonLd schema={aboutBreadcrumbSchema} />

      {/* Opening Statement */}
      <section className="relative isolate overflow-hidden">
        <div className="anime-focus-lines" aria-hidden="true" />
        <div className="halftone" aria-hidden="true" />
        <div className="lp-section relative z-10">
          <div className="max-w-5xl">
            <h1
              className="uppercase tracking-[0.025em] leading-[0.98] text-[var(--foreground)]"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(2.5rem, 5.4vw, 4.65rem)" }}
            >
              More than a freelance developer — an independent{" "}
              <span className="inline-flex items-center mx-1 px-3 py-1 border-[3px] border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[4px_4px_0_var(--border)] align-middle -translate-y-1 text-[0.72em]">
                digital studio
              </span>{" "}
              building fast, reliable websites for growing brands.
            </h1>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Link href="/contact" className="btn-primary">
                Work with me <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/archive" className="btn-secondary">
                Browse 14 shipped builds
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Portrait + Bio */}
      <section className="border-t-4 border-[var(--border)] bg-[var(--secondary)]">
        <div className="lp-section">
          <div className="grid grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="col-span-12 md:col-span-5 lg:col-span-4">
              <CharacterCard
                src="/joel-photo.jpg"
                alt="Joel Akinlosotu, web developer and designer based in Lagos, Nigeria"
                width={800}
                height={1067}
                priority
                sizes="(max-width: 768px) 100vw, 420px"
                caption="Joel Akinlosotu · Lagos, Nigeria"
              />
            </div>

            <div className="col-span-12 md:col-span-7 lg:col-span-8 lg:pl-6 max-w-[66ch] space-y-6 text-base sm:text-[17px] text-[var(--muted-foreground)] leading-[1.7]">
              <RevealText
                as="h2"
                className="font-serif text-4xl sm:text-5xl font-normal tracking-[-0.028em] text-[var(--foreground)] mb-4"
              >
                Hello, I&apos;m <em>Joel.</em>
              </RevealText>
              <p>
                I&apos;m a web developer based in Lagos, Nigeria. For the past 10 years I&apos;ve been building custom WordPress and Next.js websites for clients across e-commerce, law, aviation, education, real estate, media, and personal branding.
              </p>
              <p>
                My work favors <em>clarity over cleverness</em>. The fastest path to a strong website isn&apos;t decoration for its own sake — it&apos;s sharper hierarchy, faster loads, and decisions tied directly to business goals: earning trust, simplifying buying journeys, and making the work easy to find.
              </p>
              <p>
                I&apos;ve shipped 50+ freelance projects with a 95% client satisfaction rate. Fourteen projects are documented here — 9 featured client builds, 2 archived launches, and 3 playable R&amp;D systems.
              </p>
              <p>
                When I&apos;m not building for clients, I&apos;m reading, walking, or prototyping zero-dependency graphics and systems experiments for the browser.
              </p>
            </div>
          </div>
        </div>
      </section>

      <IndustriesMarquee />

      {/* Capabilities */}
      <section data-about-capabilities="true" className="lp-section">
        <div className="mb-12 max-w-2xl">
          <RevealText as="h2" className="lp-heading !mb-0">
            What I can do <em>for you.</em>
          </RevealText>
        </div>

        <div className="grid md:grid-cols-3 border-t border-[var(--border-strong)]">
          <div className="pt-8 pb-6 md:pr-8 space-y-3 border-b md:border-b-0 md:border-r border-[var(--border)]">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--primary)]">
              01 · Optimization &amp; SEO
            </div>
            <h3 className="font-serif text-2xl font-normal tracking-[-0.02em] text-[var(--foreground)]">
              Core Web Vitals &amp; Technical SEO
            </h3>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              Cutting load times by up to 60%, enforcing high Lighthouse scores, structured JSON-LD markup, security hardening, and dependable uptime so search engines and readers trust your site.
            </p>
          </div>
          <div className="pt-8 pb-6 md:px-8 space-y-3 border-b md:border-b-0 md:border-r border-[var(--border)]">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--primary)]">
              02 · Development
            </div>
            <h3 className="font-serif text-2xl font-normal tracking-[-0.02em] text-[var(--foreground)]">
              Next.js, Headless CMS &amp; WordPress
            </h3>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              Shipping fast Next.js App Router sites, decoupled headless WordPress + Astro frontends, and clean custom Elementor / ACF builds your team can update effortlessly.
            </p>
          </div>
          <div className="pt-8 pb-6 md:pl-8 space-y-3">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--primary)]">
              03 · E-Commerce
            </div>
            <h3 className="font-serif text-2xl font-normal tracking-[-0.02em] text-[var(--foreground)]">
              WooCommerce Catalogs &amp; Checkout
            </h3>
            <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
              Engineering high-converting online stores with 150–200+ structured SKUs, product bundles, global payment gateways (Paystack, Flutterwave, Stripe), and mobile-first checkout flows.
            </p>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section data-about-experience="true" className="border-t-4 border-[var(--border)] bg-[var(--secondary)]">
        <div className="lp-section">
          <div className="mb-12 max-w-2xl">
            <RevealText as="h2" className="lp-heading !mb-0">
              Where I&apos;ve <em>worked.</em>
            </RevealText>
          </div>

          <div className="border-t border-[var(--border-strong)]">
            {EXPERIENCE.map((exp, i) => (
              <RevealOnScroll
                key={exp.company}
                delayMs={80 * i}
                className="py-10 border-b border-[var(--border)]"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-4">
                  <div className="md:col-span-5">
                    <h3 className="font-serif text-2xl font-normal tracking-[-0.02em] text-[var(--foreground)]">
                      {exp.company}
                    </h3>
                    <p className="text-sm text-[var(--muted-foreground)] mt-1">{exp.role}</p>
                  </div>
                  <div className="md:col-span-4 font-mono text-xs text-[var(--muted-foreground)] md:pt-1.5 tabular-nums">
                    {exp.period}
                  </div>
                  <div className="md:col-span-3 font-mono text-xs text-[var(--muted-foreground)] md:text-right md:pt-1.5">
                    {exp.location}
                  </div>
                </div>
                <p className="text-sm sm:text-[15px] text-[var(--muted-foreground)] leading-relaxed mb-4 max-w-[68ch]">
                  {exp.description}
                </p>
                <ul className="space-y-1.5">
                  {exp.achievements.map((a) => (
                    <li key={a} className="text-sm text-[var(--foreground)] flex items-start gap-2.5">
                      <span className="text-[var(--primary)] leading-[1.6]" aria-hidden="true">
                        —
                      </span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* Education */}
      <section className="lp-section border-t border-[var(--border)]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <RevealText as="h2" className="lp-heading !mb-0">
              <em>Education.</em>
            </RevealText>
          </div>
          <div className="md:col-span-8 pt-2 border-t border-[var(--border-strong)] md:border-t-0 md:pt-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h3 className="font-serif text-2xl font-normal tracking-[-0.02em] text-[var(--foreground)]">
                Federal University of Technology, Akure
              </h3>
              <p className="text-sm text-[var(--muted-foreground)] mt-1">B.Tech. Statistics</p>
            </div>
            <div className="font-mono text-xs text-[var(--muted-foreground)] tabular-nums">
              2012 — 2017
            </div>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section data-about-skills="true" className="border-t-4 border-[var(--border)] bg-[var(--secondary)]">
        <div className="lp-section">
          <div className="mb-12 max-w-2xl">
            <RevealText as="h2" className="lp-heading !mb-0">
              Tools &amp; <em>craft.</em>
            </RevealText>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-12">
            {Object.entries(SKILLS).map(([category, items]) => (
              <div key={category} className="pt-5 border-t border-[var(--border)]">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--primary)] mb-4">
                  {category}
                </p>
                <div className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <span key={skill} className="lp-skill-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative isolate overflow-hidden bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-t-4 border-[var(--border)]">
        <div className="halftone-dark" aria-hidden="true" />
        <div className="lp-section relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
          <RevealText
            as="h2"
            className="uppercase tracking-[0.025em] leading-[0.98] text-[var(--obsidian-ink)] max-w-[14ch]"
            style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(2.4rem, 5.2vw, 4.25rem)" }}
          >
            Available for <em className="text-[var(--obsidian-accent)]">freelance work.</em>
          </RevealText>
          <Link href="/contact" className="btn-vermilion !py-3.5 !px-6 text-sm shrink-0">
            Start a conversation <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
