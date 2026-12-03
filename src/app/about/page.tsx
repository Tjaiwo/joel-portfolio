import type { Metadata } from "next";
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
    role: "Web Developer",
    period: "Apr 2016 — Present",
    location: "Lagos, NG",
    description: "Designed, developed, and maintained custom WordPress websites for clients across e-commerce, education, real estate, and personal branding. Built themes and plugins, integrated WooCommerce, Elementor, ACF, Mailchimp, and payment gateways. Migrated sites, optimized databases, implemented security best practices.",
    achievements: [
      "Completed 50+ freelance projects with 95% client satisfaction rate",
      "Developed a LMS for a web3 brand that achieved 20k+ unique visitors within 2 weeks of launch",
      "Reduced website load time by up to 60% through performance optimization",
    ],
  },
  {
    company: "Digisplash",
    role: "Web Developer",
    period: "Jan 2024 — Mar 2025",
    location: "Lagos, NG",
    description: "Collaborated with the Product Designer to implement website designs. Developed new features for existing websites, customized themes to meet client requirements, implemented SEO and web layouts, prepared website proposals, and provided technical support to clients.",
    achievements: [
      "Shipped 9 featured projects including Elin Group, Elin Air, Mediapool, and Clayton Prints",
      "Collaborated with designer Mayowa Oduntan on multiple redesign projects",
    ],
  },
  {
    company: "Lustre Africa",
    role: "Website Administrator",
    period: "Sep 2019 — Dec 2023",
    location: "Lagos, NG",
    description: "Managed and maintained the Lustre Africa website, handling content updates, performance monitoring, security patches, and technical support. Ensured the site remained fast, secure, and up-to-date across a 4-year tenure.",
    achievements: [
      "Maintained website uptime and performance across a 4-year tenure",
      "Implemented security patches and updates to keep the site protected",
    ],
  },
];

const SKILLS = {
  "Core": ["WordPress", "Elementor", "WooCommerce", "ACF", "PHP", "MySQL", "Rank Math"],
  "Frontend": ["React", "Next.js", "TypeScript", "Tailwind CSS", "HTML/CSS/JS"],
  "Design": ["Figma", "Adobe XD", "Canva", "PSD"],
  "Practice": ["SEO", "Responsive Design", "Performance Optimization", "Website Maintenance", "Troubleshooting", "User Research", "Usability Testing"],
};

export default function AboutPage() {
  return (
    <main className="pt-[68px] md:pt-[76px]">
      <JsonLd schema={profilePageSchema} />
      <JsonLd schema={aboutBreadcrumbSchema} />
      {/* Hero */}
      <section className="lp-section">
        <h1 className="lp-heading" style={{ fontSize: "clamp(2.25rem, 5.2vw, 4.25rem)", lineHeight: "1.08", letterSpacing: "0.025em" }}>
          I am more than a freelance web developer. I operate as a full-service{" "}
          <span className="inline-flex items-center justify-center mx-2 px-4 py-1 border-2 border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)] text-[clamp(1.2rem,3vw,2.2rem)] align-middle -translate-y-1 shadow-[4px_4px_0_var(--border)] font-normal">
            digital studio
          </span>{" "}
          building fast, reliable websites for growing brands.
        </h1>
        <a href="/contact" className="manga-button mt-8 text-base">
          Work with me →
        </a>
      </section>

      {/* Founder Profile */}
      <section className="lp-section border-t border-dashed border-primary">
        <div className="grid grid-cols-12 gap-y-10 md:gap-0 items-center">
          <div className="col-span-12 md:col-span-4 relative z-20 md:-mr-12">
            <CharacterCard
              src="/joel-photo.jpg"
              alt="Joel Akinlosotu, web developer and designer based in Lagos, Nigeria"
              width={800}
              height={1067}
              priority
              sizes="(max-width: 768px) 100vw, 420px"
              roleKanji="開発者"
              codeLabel="DEV // LAGOS"
            />
          </div>

          <div className="col-span-12 md:col-span-8 relative z-10 manga-panel overflow-hidden md:pl-16 text-lg text-muted-foreground leading-relaxed">
            <span
              className="jp-accent pointer-events-none select-none absolute right-4 bottom-2 text-[9rem] md:text-[13rem] font-black leading-none text-[var(--foreground)] opacity-[0.05]"
              aria-hidden="true"
            >
              経歴
            </span>
            <div className="relative z-10 space-y-6">
              <RevealText as="h2" className="text-4xl md:text-6xl text-foreground mb-8">
                Hey! I&apos;m Joel.
              </RevealText>
              <p>
                I'm a web developer based in Lagos, Nigeria. For the past 10 years I've been building custom WordPress and Next.js websites for clients across e-commerce, education, real estate, media, and personal branding.
              </p>
              <p>
                My work is about <em>clarity over cleverness</em>. The fastest path to a happy client isn't a fancier design, it's a clearer one. Every decision I make is measured against the business goal: reducing reliance on brokers, enabling direct customer acquisition, making the work visible.
              </p>
              <p>
                I've shipped 50+ freelance projects with a 95% client satisfaction rate. Nine of those are featured on this site as full case studies. Each one shipped, measured, and documented.
              </p>
              <p>
                When I'm not coding, I'm reading, walking, or scheming about the next project. Let's build something useful.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Industries marquee */}
      <IndustriesMarquee />

      {/* Services */}
      <section data-about-capabilities="true" className="lp-section relative overflow-hidden border-t-4 border-[var(--border)] bg-card/30">
        <span
          className="jp-accent pointer-events-none select-none absolute right-6 top-4 text-[7rem] md:text-[11rem] font-black leading-none text-foreground opacity-[0.06]"
          aria-hidden="true"
        >
          能
        </span>
        <p className="lp-section-label">Capabilities</p>
        <div className="relative inline-block">
          <span className="jp-sticker jp-accent -top-3 -right-8 rotate-3" aria-hidden="true">能力</span>
          <RevealText as="h2" className="lp-heading">What I can do for you.</RevealText>
        </div>
        
        <div className="grid md:grid-cols-3 gap-10 mt-6">
          <div className="space-y-4">
            <div className="text-sm uppercase tracking-widest text-primary mb-5" style={{ fontFamily: "var(--font-mono)" }}>01 // Optimization &amp; SEO</div>
            <h3 className="text-2xl font-normal tracking-[0.04em]">Core Web Vitals &amp; Technical SEO</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Cutting load times by up to 60%, enforcing 100 Lighthouse scores, Schema.org JSON-LD entity markup, security hardening, and uptime reliability so search engines and AI assistants rank and recommend your business.</p>
          </div>
          <div className="space-y-4 md:border-l border-dashed border-primary md:pl-8">
            <div className="text-sm uppercase tracking-widest text-primary mb-5" style={{ fontFamily: "var(--font-mono)" }}>02 // Development</div>
            <h3 className="text-2xl font-normal tracking-[0.04em]">Next.js, Headless CMS &amp; WordPress</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Shipping fast Next.js App Router sites, decoupled headless WordPress + Astro frontends (REST API / WPGraphQL), and clean custom Elementor / ACF builds you can scale and manage effortlessly.</p>
          </div>
          <div className="space-y-4 md:border-l border-dashed border-primary md:pl-8">
            <div className="text-sm uppercase tracking-widest text-primary mb-5" style={{ fontFamily: "var(--font-mono)" }}>03 // E-Commerce</div>
            <h3 className="text-2xl font-normal tracking-[0.04em]">WooCommerce Catalogs &amp; Stripe</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">Engineering high-converting online stores with 150–200+ structured SKUs, product bundles, global payment gateways (Paystack, Flutterwave, Stripe), and mobile-first checkout flows.</p>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section data-about-experience="true" className="lp-section relative overflow-hidden border-t-4 border-[var(--border)]">
        <span
          className="jp-accent pointer-events-none select-none absolute right-6 top-4 text-[7rem] md:text-[11rem] font-black leading-none text-foreground opacity-[0.06]"
          aria-hidden="true"
        >
          経
        </span>
        <div className="relative flex items-center gap-3">
          <p className="lp-section-label">Experience</p>
          <span className="jp-sticker jp-accent static relative -top-1 -rotate-2" aria-hidden="true">経歴</span>
        </div>
        <RevealText as="h2" className="lp-heading">Where I&apos;ve worked.</RevealText>

        <div className="mt-8">
          {EXPERIENCE.map((exp, i) => (
            <RevealOnScroll
              key={exp.company}
              delayMs={100 * i}
              className="mb-12 pb-12 border-b border-dashed border-primary last:border-0 last:mb-0 last:pb-0"
            >
              <div className="grid md:grid-cols-4 gap-4 mb-4">
                <div className="md:col-span-2">
                  <h3 className="text-xl tracking-[0.04em]">{exp.company}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{exp.role}</p>
                </div>
                <div className="text-sm text-muted-foreground">{exp.period}</div>
                <div className="text-sm text-muted-foreground">{exp.location}</div>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mb-4 max-w-2xl">
                {exp.description}
              </p>
              <div className="space-y-1.5">
                {exp.achievements.map((a) => (
                  <p key={a} className="text-sm text-primary flex gap-2">
                    <span className="opacity-50">✳</span>
                    {a}
                  </p>
                ))}
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="lp-section relative overflow-hidden border-t-4 border-[var(--border)]">
        <span
          className="jp-accent pointer-events-none select-none absolute right-6 top-4 text-[7rem] md:text-[11rem] font-black leading-none text-foreground opacity-[0.06]"
          aria-hidden="true"
        >
          学
        </span>
        <p className="lp-section-label">Education</p>
        <div className="relative inline-block">
          <span className="jp-sticker jp-accent -top-3 -right-8 -rotate-3" aria-hidden="true">学歴</span>
          <RevealText as="h2" className="lp-heading">Where I studied.</RevealText>
        </div>
        <div className="grid md:grid-cols-4 gap-6 mt-8">
          <div className="md:col-span-2">
            <h3 className="text-xl tracking-[0.04em]">Federal University of Technology, Akure</h3>
            <p className="text-sm text-muted-foreground mt-1">B.Tech. Statistics</p>
          </div>
          <div className="text-sm text-muted-foreground">2012 — 2017</div>
        </div>
      </section>

      {/* Skills */}
      <section data-about-skills="true" className="lp-section relative overflow-hidden border-t-4 border-[var(--border)]">
        <span
          className="jp-accent pointer-events-none select-none absolute right-6 top-4 text-[7rem] md:text-[11rem] font-black leading-none text-foreground opacity-[0.06]"
          aria-hidden="true"
        >
          技
        </span>
        <p className="lp-section-label">Skills</p>
        <div className="relative inline-block">
          <span className="jp-sticker jp-accent -top-3 -right-8 rotate-2" aria-hidden="true">技術</span>
          <RevealText as="h2" className="lp-heading">What I work with.</RevealText>
        </div>

        <div className="space-y-10 mt-8">
          {Object.entries(SKILLS).map(([category, items]) => (
            <div key={category}>
              <p className="lp-section-label mb-3">{category}</p>
              <div className="flex flex-wrap gap-2.5">
                {items.map((skill) => (
                  <span key={skill} className="lp-skill-tag">{skill}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="lp-section border-t border-dashed border-primary">
        <p className="lp-section-label">Let&apos;s talk</p>
        <RevealText as="h2" className="lp-heading">
          Available for<br />
          <em>freelance work.</em>
        </RevealText>
        <a
          href="/contact"
          className="manga-button mt-6 text-base"
        >
          Start a conversation →
        </a>
      </section>
    </main>
  );
}
