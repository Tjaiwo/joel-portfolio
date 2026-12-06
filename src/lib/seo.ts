import type { CaseStudy } from "@/data/case-studies";

export const SITE_URL = "https://www.joelakinlosotu.xyz";
export const SITE_LAST_UPDATE = "2026-12-01";
export const AUTHOR_NAME = "Joel Akinlosotu";
export const STUDIO_NAME = "Joel Akinlosotu Studio";
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SERVICE_ID = `${SITE_URL}/#service`;

export const SAME_AS = [
  "https://linkedin.com/in/joelakinlosotu",
  "https://instagram.com/joelakinlosotu",
  "https://github.com/Tjaiwo",
];

export const CORE_KEYWORDS: string[] = [
  "Joel Akinlosotu",
  "freelance web developer Lagos",
  "hire web developer Nigeria",
  "Next.js freelance developer",
  "WordPress developer Lagos",
  "headless WordPress developer",
  "WooCommerce developer Nigeria",
  "Next.js and WordPress developer",
  "Elementor developer Lagos",
  "custom WordPress theme developer",
  "Core Web Vitals optimization expert",
  "technical SEO web developer",
  "Astro headless WordPress",
  "remote frontend developer WAT timezone",
  "high-converting business website designer",
];

export const FAQ_ITEMS = [
  {
    question: "Who is Joel Akinlosotu and what does he build?",
    answer:
      "Joel Akinlosotu is a Lagos-based senior web developer and designer with 10+ years of experience and 50+ shipped websites across Next.js, custom WordPress, headless CMS, and WooCommerce, with a 95% client retention rate.",
  },
  {
    question: "Can you migrate a slow WordPress site to headless Next.js or Astro?",
    answer:
      "Yes. Joel decouples slow WordPress themes into headless REST or WPGraphQL APIs paired with Next.js or Astro frontends on Vercel, lifting Core Web Vitals and cutting page load times by up to 60%.",
  },
  {
    question: "What industries and store sizes do you support?",
    answer:
      "Shipped production builds span private aviation booking (Elin Air), industrial conglomerates (Elin Group), 150+ SKU WooCommerce equipment catalogs (Clayton Prints), luxury jewelry, architecture firms, and media brands.",
  },
  {
    question: "Do you work with international clients outside Nigeria?",
    answer:
      "Yes. Operating on West Africa Time (WAT / GMT+1) provides full daytime overlap with UK and European teams and morning overlap with North America, with flexible USD, GBP, EUR, or NGN invoicing.",
  },
  {
    question: "How quickly can we start a website or speed optimization project?",
    answer:
      "Use the project brief form on /contact or email hello@joelakinlosotu.xyz to get a scoped reply within 24 hours, clear milestones, and transparent fixed-scope or retainer pricing.",
  },
] as const;

export const SERVICE_OFFERINGS = [
  {
    name: "Next.js & Headless Frontend Engineering",
    description:
      "High-speed marketing sites, interactive portfolios, and decoupled CMS frontends built with Next.js App Router, React, TypeScript, and Astro.",
  },
  {
    name: "Custom WordPress & Elementor Architecture",
    description:
      "Bespoke themes, Custom Post Types, ACF data modeling, security hardening, and clean CMS authoring systems without plugin bloat.",
  },
  {
    name: "WooCommerce Storefronts & Checkout CRO",
    description:
      "Multi-category e-commerce catalogs (150+ SKUs), bundle flows, payment gateway integration, and mobile speed tuning.",
  },
  {
    name: "Core Web Vitals, Technical SEO & AEO",
    description:
      "100 Lighthouse optimization, Schema.org JSON-LD entity graphs, semantic HTML, WCAG AA accessibility, and AI search discoverability.",
  },
] as const;

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

export function toIsoMonthDate(dateStr: string): string {
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length === 2) {
    const month = MONTHS[parts[0].toLowerCase()];
    const year = parts[1];
    if (month && /^\d{4}$/.test(year)) {
      return `${year}-${month}-01`;
    }
  }
  return "2024-01-01";
}

export function buildBreadcrumb(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}

const TITLE_OVERRIDES: Record<string, string> = {
  atomdsn: "Atom Redesign — Agency Case Study by Joel Akinlosotu",
  "adeleye-associates": "Adeleye & Associates — Legal Case Study | Joel Akinlosotu",
  "cedar-rush": "Cedar Rush — Web Case Study by Joel Akinlosotu Studio",
};

const DESC_OVERRIDES: Record<string, string> = {
  alukayode:
    "Digital portfolio for an experiential and brand creative director. Minimal, high-contrast WordPress build focused on editorial photography and clarity.",
  livewithlatasha:
    "Building a high-performance digital platform for a leading media strategist. Headless WordPress powered by an Astro frontend crafted by Joel Akinlosotu.",
  "elin-group":
    "Branding and digital architecture for a diversified African industrial conglomerate. WordPress engineering and information design built by Joel Akinlosotu.",
  mediapool:
    "Building a digital storefront for a leading Nigerian media buying agency. Bespoke WordPress architecture, UX structure, and motion by Joel Akinlosotu.",
  "clayton-prints":
    "Building a WooCommerce store for printing equipment with 150+ SKUs across 8 categories. High-speed storefront engineering delivered by Joel Akinlosotu.",
  "evan-micky":
    "Building a documentary-style wedding photography portfolio with immersive galleries. High-speed WordPress craft and art direction built by Joel Akinlosotu.",
  atomdsn:
    "Full redesign of an experiential design agency website by Joel Akinlosotu. WordPress, Elementor Pro, GSAP motion, and Before/After comparison.",
  "adeleye-associates":
    "WordPress platform engineered for Adeyanju Adeleye & Associates across 15 business and personal legal practice areas, designed by Mayowa.",
  "diamond-source":
    "Contributing to a custom jewelry e-commerce experience for engagement rings and wedding bands. Structured WordPress catalog architecture by Joel Akinlosotu.",
  "designed-spaces":
    "Building a portfolio-driven website for an architecture firm delivering end-to-end spaces. Editorial layout and WordPress engineering by Joel Akinlosotu.",
  "cedar-rush":
    "Building a digital presence for Nigeria's leading creative production and media company. Bespoke WordPress build and project showcase by Joel Akinlosotu.",
};

export function buildCaseStudyTitle(cs: CaseStudy): string {
  if (TITLE_OVERRIDES[cs.slug]) {
    return TITLE_OVERRIDES[cs.slug];
  }

  const shortIndustry = cs.meta.industry.split("/")[0].trim();
  const candidates = [
    `${cs.title} — ${cs.meta.industry} Case Study | Joel Akinlosotu`,
    `${cs.title} — ${shortIndustry} Case Study | Joel Akinlosotu`,
    `${cs.title} — Web Case Study by Joel Akinlosotu`,
    `${cs.title} Case Study | Joel Akinlosotu Portfolio`,
    `${cs.title} (${shortIndustry}) Case Study | Joel`,
    `${cs.title} — ${shortIndustry} Case Study by Joel`,
  ];

  for (const c of candidates) {
    if (c.length >= 50 && c.length <= 60) return c;
  }

  const base = `${cs.title} — Web Design Case Study by Joel Akinlosotu`;
  if (base.length >= 50 && base.length <= 60) return base;
  return base.slice(0, 60);
}

export function buildCaseStudyDescription(cs: CaseStudy): string {
  if (DESC_OVERRIDES[cs.slug]) {
    return DESC_OVERRIDES[cs.slug];
  }

  const cleanTagline = cs.tagline.trim().replace(/\.+$/, "");
  const cleanResults = cs.cardResults.trim().replace(/\.+$/, "");
  const firstTwoServices = cs.meta.services.slice(0, 2).join(" & ");

  const candidates = [
    `${cleanTagline}. Built by Joel Akinlosotu using ${cs.meta.services.slice(0, 3).join(", ")}.`,
    `${cleanTagline}. ${cleanResults}. Built by Joel Akinlosotu using ${firstTwoServices}.`,
    `${cleanTagline}. Custom ${firstTwoServices} solution crafted by Lagos web developer Joel Akinlosotu.`,
  ];

  for (const c of candidates) {
    if (c.length >= 150 && c.length <= 160) return c;
  }

  return candidates[0].slice(0, 159).replace(/\s+\S*$/, "") + ".";
}
