export type CaseStudyBlock =
  | { type: "text"; id: string; heading: string; body: string[]; }
  | { type: "text-image"; id: string; heading: string; body: string[]; image: { src: string; alt: string; caption?: string; link?: string }; imagePosition?: "right" | "left" | "full"; }
  | { type: "image"; id: string; src: string; alt: string; caption?: string; parallax?: boolean; link?: string; }
  | { type: "gallery"; id: string; images: { src: string; alt: string; caption?: string; link?: string }[]; columns?: 2 | 3; }
  | {
      type: "before-after";
      id: string;
      heading?: string;
      description?: string;
      before: { src: string; alt: string; label?: string };
      after: { src: string; alt: string; label?: string };
      caption?: string;
      initialPosition?: number;
    }
  | { type: "quote"; id: string; text: string; attribution?: string; }
  | { type: "stats"; id: string; heading?: string; stats: { value: string; label: string; sublabel?: string }[]; };

export type ProjectCategoryId =
  | "corporate"
  | "brands-studios"
  | "ecommerce"
  | "lab";

export type ProjectCategoryMeta = {
  id: ProjectCategoryId;
  code: string;
  label: string;
  shortLabel: string;
  description: string;
};

export const PROJECT_CATEGORIES: readonly ProjectCategoryMeta[] = [
  {
    id: "corporate",
    code: "01",
    label: "Corporate & Institutions",
    shortLabel: "Corporate",
    description:
      "Conglomerates, aviation, law firms, and enterprise platforms built for clarity and lead capture.",
  },
  {
    id: "brands-studios",
    code: "02",
    label: "Brands, Agencies & Portfolios",
    shortLabel: "Brands & Studios",
    description:
      "Editorial platforms, headless frontends, experiential agencies, and visual showcases.",
  },
  {
    id: "ecommerce",
    code: "03",
    label: "E-Commerce & Catalogs",
    shortLabel: "E-Commerce",
    description:
      "High-SKU WooCommerce storefronts, catalog migrations, and streamlined checkout flows.",
  },
  {
    id: "lab",
    code: "04",
    label: "R&D & Custom Systems",
    shortLabel: "R&D Lab",
    description:
      "Zero-dependency compilers, distributed Raft consensus, WebGPU/WebGL2 engines, and custom audio synthesis.",
  },
] as const;

export type CaseStudy = {
  slug: string;
  featured: boolean;
  status: "Live" | "In Progress" | "Archived";
  title: string;
  tagline: string;
  intro: string[];
  meta: { industry: string; services: string[]; date: string; duration: string; };
  liveUrl: string;
  heroImage: string;
  heroImageLink?: string;
  heroImageAlt: string;
  cardImage: string;
  cardWidth: number;
  cardHeight: number;
  cardDescription: string;
  cardResults: string;
  cardTags: string[];
  designer?: boolean;
  category?: "client" | "lab";
  projectCategory: ProjectCategoryId;
  blocks: CaseStudyBlock[];
  resultsFootnote?: string;
  nextSlug: string | null;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "alukayode",
    featured: false,
    status: "Live",
    projectCategory: "brands-studios",
    title: "Alu Kayode",
    tagline: "Digital portfolio for a leading experiential and brand creative director.",
    intro: [
      "Alu Kayode is an experiential design strategist who has crafted brand activations for global names like Martell, Sprite, and Jack Daniel's. When your work is entirely about physical space and tactile experiences, your digital footprint needs to get out of the way and let the work speak.",
      "The brief was to create a minimal, high-contrast portfolio that serves as a quiet gallery for vibrant, loud, and immersive real-world projects. The solution was a bespoke WordPress build focusing on typography and deep, border-to-border image displays."
    ],
    meta: {
      industry: "Experiential Design",
      services: ["Web Design", "WordPress Development", "Portfolio Architecture", "SEO"],
      date: "October 2024",
      duration: "3 weeks",
    },
    liveUrl: "https://alukayode.com/",
    heroImage: "/screenshots/case-studies/alukayode/desktop-home.webp",
    heroImageAlt: "Alu Kayode homepage hero",
    heroImageLink: "https://alukayode.com/",
    cardImage: "/screenshots/case-studies/alukayode/desktop-home.webp",
    cardWidth: 1440,
    cardHeight: 900,
    cardDescription: "Minimalist portfolio for an experiential design director.",
    cardResults: "A high-contrast, distraction-free gallery for physical design projects",
    cardTags: ["WordPress", "Elementor", "Portfolio"],
    designer: false,
    blocks: [
      {
        type: "image",
        id: "hero-break",
        src: "/screenshots/case-studies/alukayode/desktop-work.webp",
        alt: "Alu Kayode portfolio grid",
        caption: "Work index. A borderless grid designed to give maximum screen real estate to physical design projects.",
        parallax: true,
        link: "https://alukayode.com/",
      },
      {
        type: "text",
        id: "architecture",
        heading: "A quiet gallery for loud work",
        body: [
          "Experiential design is inherently noisy. It involves lighting rigs, crowd control, brand colors, and massive physical structures. A portfolio site for this kind of work shouldn't add more noise.",
          "We stripped away all unnecessary UI chrome. No heavy borders, no complex navigation structures, and no distracting micro-interactions. The site acts as a stark white gallery wall, allowing the vibrant colors of his experiential campaigns to stand out."
        ],
      },
      {
        type: "text-image",
        id: "services",
        heading: "Structuring the narrative",
        body: [
          "While the homepage acts as a purely visual hook, the inner pages need to establish industry authority. The About and Services sections employ an editorial typographic scale to deliver his manifesto without interrupting the visual flow.",
          "We used a modular block approach for the case studies, allowing the client to easily swap between full-width imagery and detailed text columns depending on the scope of the physical event."
        ],
        image: {
          src: "/screenshots/case-studies/alukayode/desktop-about.webp",
          alt: "Alu Kayode about section",
          caption: "About section. Establishing authority through clean, stark typography.",
          link: "https://alukayode.com/"
        },
        imagePosition: "right"
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 3,
        images: [
          { src: "/screenshots/case-studies/alukayode/mobile-home.webp", alt: "Mobile homepage", caption: "Mobile home", link: "https://alukayode.com/" },
          { src: "/screenshots/case-studies/alukayode/mobile-about.webp", alt: "Mobile about", caption: "Mobile about", link: "https://alukayode.com/" },
          { src: "/screenshots/case-studies/alukayode/mobile-contact.webp", alt: "Mobile contact", caption: "Mobile contact", link: "https://alukayode.com/" },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Measurable outcomes",
        stats: [
          { value: "0", label: "UI Distractions", sublabel: "Pure content focus" },
          { value: "100%", label: "Screen usage", sublabel: "Edge-to-edge layout" },
          { value: "< 2s", label: "Load time", sublabel: "Despite heavy imagery" },
          { value: "3 weeks", label: "Build time", sublabel: "Kickoff to launch" }
        ]
      },
      {
        type: "quote",
        id: "closing",
        text: "The best portfolio designs are the ones you don't notice. When the user's attention is entirely on the case study imagery rather than the website wrapping it, the design has succeeded.",
      },
    ],
    nextSlug: "elin-group",
  },

  {
    slug: "elin-group",
    featured: true,
    status: "Live",
    projectCategory: "corporate",
    title: "Elin Group",
    tagline: "Branding and digital architecture for a diversified African industrial platform.",
    intro: [
      "Elin Group operates seven subsidiaries across six sectors. Energy, aviation, mining, construction, real estate, and power. Each business has its own leadership, services, target audience, and brand voice.",
      "The brief was to build one corporate website that could hold all seven businesses without flattening any of them. The result is a hub-and-spoke architecture with a shared design system that lets each subsidiary tell its own story while keeping the parent platform coherent.",
    ],
    meta: {
      industry: "Industrial Conglomerate",
      services: ["Web Design", "WordPress Development", "Information Architecture", "SEO", "Design System"],
      date: "August 2026",
      duration: "5 weeks",
    },
    liveUrl: "https://elin-group.com/",
    heroImage: "/screenshots/case-studies/elin-group/desktop-businesses.webp",
    heroImageLink: "https://elin-group.com/businesses/",
    heroImageAlt: "Elin Group businesses directory with subsidiary cards",
    cardImage: "/screenshots/elingroup.webp",
    cardWidth: 800,
    cardHeight: 450,
    cardDescription: "Corporate website for a diversified African industrial platform.",
    cardResults: "7 subsidiary brands unified under one industrial platform",
    cardTags: ["WordPress", "Elementor", "Corporate", "SEO"],
    designer: true,
    blocks: [
      { type: "image", id: "hero-break", src: "/screenshots/case-studies/elin-group/desktop-oil-gas.webp", alt: "Elin Oil and Gas Services subsidiary landing page", caption: "Elin Oil and Gas Services subsidiary page. One of seven dedicated subsidiary landing pages.", parallax: true },
      { type: "text", id: "platform", heading: "Seven businesses, one platform", body: [
        "The trap with multi-business corporate sites is that they either become a confusing directory, where every subsidiary fights for attention on the homepage, or a flattening brochure, where every subsidiary gets the same generic treatment. Neither serves the audience. Investors want clarity, prospective employees want depth, and existing clients want quick access to the specific business they work with.",
        "The hub-and-spoke architecture gives each subsidiary its own landing page with a shared design system. Typography, color tokens, layout grid, navigation. But each subsidiary gets full control over its own hero imagery, content sections, and call-to-action.",
      ]},
      { type: "text-image", id: "architecture", heading: "Hub-and-spoke architecture", body: [
        "The corporate homepage acts as the entry point, with a clear directory of subsidiaries that each link out to a dedicated landing page. Visitors scanning the homepage see a unified industrial platform with the same visual language and quality bar.",
        "Clicking into any subsidiary feels like landing on a purpose-built site for that business. Shared elements like leadership, sustainability, and careers sit at the corporate level so they stay consistent across all seven spokes.",
      ], image: { src: "/screenshots/case-studies/elin-group/desktop-businesses.webp", alt: "Elin Group businesses directory with sector cards", caption: "Businesses directory. Each card links to a dedicated subsidiary site.", link: "https://elin-group.com/businesses/" }, imagePosition: "full" },
      { type: "text", id: "content-model", heading: "Custom post type for subsidiaries", body: [
        "A custom post type with fields for sector, services, leadership team, and contact routing means adding a new business later won't require touching the layout. The discipline paid off. Adding an eighth subsidiary would take less than a day of content work, no code changes required.",
      ]},
      { type: "image", id: "detail-break-2", src: "/screenshots/case-studies/elin-group/desktop-leadership.webp", alt: "Elin Group leadership team page", parallax: true },
      { type: "text", id: "seo", heading: "Schema markup for industrial groups", body: [
        "Each subsidiary could rank for its own branded terms while passing authority up to the parent domain. Schema markup for Organization and SubOrganization relationships was set up so search engines understood the corporate hierarchy from day one.",
      ]},
      { type: "text", id: "process", heading: "Five weeks, seven launches", body: [
        "Week one was information architecture. Weeks two and three were the corporate-level build. Week four was the subsidiary template plus three subsidiary pages populated with real content. Week five was the remaining four subsidiaries, performance pass, and SEO setup.",
        "Going live with all seven at once meant the template had to be designed once and resist the urge to over-customize per business. The discipline is what made the project scale.",
      ]},
      { type: "gallery", id: "gallery", columns: 3, images: [
        { src: "/screenshots/case-studies/elin-group/mobile-businesses.webp", alt: "Elin Group businesses directory on mobile", caption: "Mobile businesses directory", link: "https://elin-group.com/businesses/" },
        { src: "/screenshots/case-studies/elin-group/mobile-about.webp", alt: "Elin Group about page on mobile", caption: "Mobile about page", link: "https://elin-group.com/about/" },
        { src: "/screenshots/case-studies/elin-group/mobile-oil-gas.webp", alt: "Elin Oil and Gas subsidiary on mobile", caption: "Mobile subsidiary page", link: "https://elin-group.com/businesses/elin-oil-and-gas-services/" },
      ]},
      { type: "stats", id: "results", heading: "Measurable outcomes", stats: [
        { value: "99", label: "PageSpeed desktop", sublabel: "audited Sept 2026" },
        { value: "98", label: "PageSpeed mobile", sublabel: "up from 38" },
        { value: "0.6s", label: "LCP desktop", sublabel: "0 CLS, 0ms TBT" },
        { value: "+40%", label: "Organic traffic", sublabel: "in 3 months" },
      ]},
      { type: "quote", id: "designer-quote", text: "Seven businesses in five weeks required a developer who could think in systems. Joel built the architecture that let each subsidiary tell its own story while keeping the parent platform coherent.", attribution: "Mayowa Oduntan â€” UX Designer (thisismayor.webflow.io)" },
      { type: "quote", id: "closing", text: "The platform gave Elin Group a foundation to communicate as a unified industrial group, critical for investor conversations and partnership discussions where perception of scale matters as much as the actual business footprint." },
    ],
    nextSlug: "elin-air",
  },

  {
    slug: "elin-air",
    featured: true,
    status: "Live",
    projectCategory: "corporate",
    title: "Elin Air",
    tagline: "Building a private aviation brand's digital front door for direct bookings.",
    intro: [
      "Elin Air is a full-service aviation company offering private jet charter, helicopter services, air cargo logistics, FBO operations, and MRO services. Their previous site looked decent, but it didn't convert visitors into charter requests and it didn't feel like the premium service it was supposed to represent.",
      "Working alongside designer Mayowa Oduntan, I built the production WordPress implementation of her redesign. The goal was to give Elin Air a digital presence that built trust, showcased the fleet, and let prospective clients move from interest to inquiry in under three clicks.",
    ],
    meta: {
      industry: "Aviation & Logistics",
      services: ["Web Development", "WordPress", "Performance Engineering", "SEO", "Booking System"],
      date: "March 2026",
      duration: "3 weeks",
    },
    liveUrl: "https://flyelinair.com/",
    heroImage: "/screenshots/case-studies/elin-air/desktop-fleet.webp",
    heroImageLink: "https://flyelinair.com/fleet/",
    heroImageAlt: "Elin Air fleet showcase with aircraft cards",
    cardImage: "/screenshots/flyelinair.webp",
    cardWidth: 800,
    cardHeight: 500,
    cardDescription: "Aviation company website with booking system.",
    cardResults: "Integrated booking system with fleet showcase",
    cardTags: ["WordPress", "Elementor", "Booking System", "SEO"],
    designer: true,
    blocks: [
      { type: "image", id: "hero-break", src: "/screenshots/case-studies/elin-air/desktop-fleet.webp", alt: "Elin Air fleet detail page", caption: "Fleet showcase with aircraft cards", parallax: true },
      { type: "text", id: "transformation", heading: "From brochure to booking platform", body: [
        "The legacy Elin Air site looked decent, but it didn't actually convert visitors into charter requests. Five distinct service lines were presented as a flat list of links with no clear hierarchy, and the only conversion path was a generic contact form buried two pages deep.",
        "The redesign reframed the site around visitor intent. Fly, ship, or service. Each path leads to a focused booking flow instead of a generic contact page, and the homepage gives visitors a clear next step within two clicks of arriving.",
      ]},
      { type: "text-image", id: "fleet", heading: "Fleet as a showcase", body: [
        "Each aircraft now has its own detail page with specifications, capacity, range, and interior photography. Visitors can compare aircraft side by side before submitting a charter request, which means the inquiries that do come through are better qualified and faster to close.",
        "Micro-animations on the fleet cards, smooth scroll to anchor sections, a sticky mobile CTA. Every interaction got a small detail pass, but none of it at the cost of perceived load time.",
      ], image: { src: "/screenshots/case-studies/elin-air/desktop-fleet-grid.webp", alt: "Elin Air fleet grid with aircraft cards", caption: "Each aircraft has its own detail page with specifications, capacity, range, and interior photography.", link: "https://flyelinair.com/fleet/" }, imagePosition: "full" },
      { type: "text", id: "performance", heading: "Performance as a feature", body: [
        "The legacy site loaded in 4.2 seconds on mobile, unacceptable for a brand selling premium aviation experiences. Hero imagery was re-encoded as WebP and served through Cloudflare. Plugins were audited and stripped to the four that were actually doing work.",
        "The result was a 92 mobile PageSpeed score at launch, with a 1.4 second LCP on 4G. The site feels premium without making visitors wait for it.",
      ]},
      { type: "image", id: "detail-break-2", src: "/screenshots/case-studies/elin-air/desktop-safety.webp", alt: "Elin Air safety protocol page", parallax: true },
      { type: "text", id: "booking-flow", heading: "Booking flow rebuilt", body: [
        "The old contact form was a single page with twelve fields. The new flow is multi-step. Service type, dates, passenger count, contact details. Each step takes less than 30 seconds to complete, and submission routes directly to the operations team instead of going through a general inbox.",
      ]},
      { type: "text", id: "collaboration", heading: "Three weeks, one blueprint", body: [
        "Mayowa Oduntan had already validated the homepage in Figma Site before development started, so stakeholders had seen the interactions and approved the direction. Week one was structure. Week two was visual implementation. Week three was the performance pass.",
        "We launched three days ahead of the original deadline, with the staging site scoring 92 on mobile PageSpeed before any production CDN tuning.",
      ]},
      { type: "gallery", id: "gallery", columns: 3, images: [
        { src: "/screenshots/case-studies/elin-air/mobile-fleet.webp", alt: "Elin Air fleet on mobile", caption: "Mobile charter request" },
        { src: "/screenshots/case-studies/elin-air/mobile-charter-request.webp", alt: "Elin Air charter request on mobile", caption: "Mobile fleet" },
        { src: "/screenshots/case-studies/elin-air/mobile-safety.webp", alt: "Elin Air safety protocol on mobile", caption: "Mobile safety", link: "https://flyelinair.com/help/safety-protocol" },
      ]},
      { type: "stats", id: "results", heading: "Measurable outcomes", stats: [
        { value: "92", label: "PageSpeed mobile", sublabel: "up from 41" },
        { value: "1.4s", label: "LCP on 4G", sublabel: "down from 4.2s" },
        { value: "9/10", label: "Client satisfaction", sublabel: "post-launch review" },
        { value: "3 days", label: "Ahead of deadline", sublabel: "2-week build, 11 days" },
      ]},
      { type: "quote", id: "designer-quote", text: "Working with Joel meant the redesign didn't stop at handoff. Every interaction, every micro-animation, every performance decision was preserved in the build exactly as designed. That's rare.", attribution: "Mayowa Oduntan â€” UX Designer (thisismayor.webflow.io)" },
      { type: "quote", id: "closing", text: "The fastest path to a happy client isn't a fancier design, it's a clearer one. Every decision was measured against the goal of reducing reliance on charter brokers by enabling direct customer acquisition." },
    ],
    resultsFootnote: "PageSpeed scores reflect launch state (March 2026). Current scores may differ due to ongoing content and feature additions.",
    nextSlug: "evan-micky",
  },

  {
    slug: "adeleye-associates",
    featured: true,
    status: "Live",
    projectCategory: "corporate",
    title: "Adeleye & Associates",
    tagline: "Clear, client-first web platform for a Nigerian corporate and personal law firm.",
    intro: [
      "Adeyanju Adeleye & Associates is a full-service Nigerian law firm headquartered in Ibadan and serving businesses, entrepreneurs, and families nationwide across Lagos, Abuja, and Port Harcourt. They needed a digital home that replaced intimidating legal jargon with approachable clarity.",
      "Working from UI/UX design by Mayowa (Digisplash), I developed the WordPress build on Hello Elementor and Elementor Proâ€”engineering the textured cream-and-navy aesthetic, dual Business/Individual service architecture, partner profiles, and structured MetForm intake funnel in two weeks.",
    ],
    meta: {
      industry: "Legal Services / Law Firm",
      services: ["WordPress Development", "Elementor Pro", "MetForm Intake", "Responsive UI", "SEO"],
      date: "October 2026",
      duration: "2 weeks",
    },
    liveUrl: "https://adeleyeassociates.ng/",
    heroImage: "/screenshots/case-studies/adeleye-associates/desktop-home.webp",
    heroImageAlt: "Adeyanju Adeleye & Associates homepage hero",
    heroImageLink: "https://adeleyeassociates.ng/",
    cardImage: "/screenshots/case-studies/adeleye-associates/desktop-home.webp",
    cardWidth: 1440,
    cardHeight: 900,
    cardDescription: "Nigerian corporate and individual law firm website.",
    cardResults: "15 practice areas structured for business & individual clients",
    cardTags: ["WordPress", "Elementor Pro", "Legal", "SEO"],
    designer: true,
    blocks: [
      {
        type: "image",
        id: "hero-break",
        src: "/screenshots/case-studies/adeleye-associates/desktop-services.webp",
        alt: "Adeleye & Associates services page separating Business and Individual legal solutions",
        caption: "Services architecture. Tabbed navigation separates 11 corporate capabilities from 4 personal legal services.",
        parallax: true,
        link: "https://adeleyeassociates.ng/services/",
      },
      {
        type: "text",
        id: "positioning",
        heading: "Legal help without the jargon",
        body: [
          "Most law firm websites blur corporate transactions together with personal matters, forcing visitors to hunt for basic relevance. We structured the site around two clear audience tracks: Business Services (11 commercial, regulatory, IP, finance, employment, and tech areas) and Individual Services (Wills & Trusts, Family Law, Dispute Resolution, Real Estate).",
          "Above the fold, visitors see plain-language positioning ('Legal Help That Actually Makes Sense'), immediate consultation triggers, and a four-step engagement roadmap from Consultation through Resolution.",
        ],
      },
      {
        type: "text-image",
        id: "design-engineering",
        heading: "Translating Mayowa's editorial design",
        body: [
          "Mayowa's art direction pairs warm paper-grain backgrounds and midnight-navy surfaces with editorial Cormorant Garamond serifs, Barlow sans labels, and a signature four-square color motif across section transitions.",
          "My role was engineering every visual detail into reusable Elementor Pro templates with responsive spacing, split-arrow CTAs, custom monogram headers, and accessible interactive accordions across desktop and mobile.",
        ],
        image: {
          src: "/screenshots/case-studies/adeleye-associates/desktop-about.webp",
          alt: "Adeleye & Associates about page editorial layout",
          caption: "About experience pairing paper textures, blue keyword accents, and firm background.",
          link: "https://adeleyeassociates.ng/about/",
        },
        imagePosition: "full",
      },
      {
        type: "text",
        id: "leadership",
        heading: "Credibility backed by leadership",
        body: [
          "In legal services, trust sits with the partners advising your case. The About and Team architecture showcases Managing Partners trained at Harvard Law School alongside sector expertise in Energy & Natural Resources, Financial Institutions, Agriculture, and Media & Entertainment.",
          "Combined with client testimonials and FAQs, prospective clients get proof before opening the consultation form.",
        ],
      },
      {
        type: "image",
        id: "detail-break-2",
        src: "/screenshots/case-studies/adeleye-associates/desktop-team.webp",
        alt: "Adeleye & Associates leadership team grid",
        caption: "Leadership showcase introducing Managing Partners and recruitment pathways.",
        parallax: true,
        link: "https://adeleyeassociates.ng/about/our-team/",
      },
      {
        type: "text",
        id: "intake",
        heading: "Friction-free client intake in two weeks",
        body: [
          "Week one focused on core layout systems, typography tokens, and the Business/Individual service showcase. Week two covered About, Team, Careers, and a React-powered MetForm contact workflow routing Business, Personal, and General inquiries cleanly across dedicated legal desks.",
        ],
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 3,
        images: [
          { src: "/screenshots/case-studies/adeleye-associates/mobile-home.webp", alt: "Adeleye & Associates mobile homepage", caption: "Mobile home", link: "https://adeleyeassociates.ng/" },
          { src: "/screenshots/case-studies/adeleye-associates/mobile-services.webp", alt: "Adeleye & Associates mobile services tabs", caption: "Mobile services", link: "https://adeleyeassociates.ng/services/" },
          { src: "/screenshots/case-studies/adeleye-associates/mobile-contact.webp", alt: "Adeleye & Associates mobile contact form", caption: "Mobile consultation form", link: "https://adeleyeassociates.ng/contact/" },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Measurable outcomes",
        stats: [
          { value: "15", label: "Practice areas", sublabel: "11 business + 4 personal" },
          { value: "4", label: "Process stages", sublabel: "Consultation to Resolution" },
          { value: "4", label: "Regional hubs", sublabel: "Ibadan, Lagos, Abuja, PH" },
          { value: "2 weeks", label: "Build time", sublabel: "Elementor Pro + MetForm" },
        ],
      },
      {
        type: "quote",
        id: "closing",
        text: "A modern law firm website shouldn't feel like a dusty textbook. Working alongside Mayowa's sharp editorial direction, we delivered an approachable, fast WordPress platform ready to scale across Nigeria.",
      },
    ],
    nextSlug: "alukayode",
  },

  {
    slug: "livewithlatasha",
    featured: true,
    status: "Live",
    projectCategory: "brands-studios",
    title: "Live With Latasha",
    tagline: "Building a high-performance digital platform for a leading media and communications strategist.",
    intro: [
      "Live With Latasha is a strategy, media, communications, and advisory platform built at the intersection of culture, influence, and impact. Working with brands like The Glenlivet, Konga, and AFRIFF, the platform needed a digital presence that matched the caliber of the rooms she operates in.",
      "The brief was straightforward: build a site that feels premium, loads instantly, and allows her team to publish editorial content without touching code. The solution was a headless architecture that decoupled the content management from the presentation layer.",
    ],
    meta: {
      industry: "Media & PR",
      services: ["Headless Architecture", "Astro", "GSAP Animations", "WordPress CMS"],
      date: "October 2026",
      duration: "4 weeks",
    },
    liveUrl: "https://livewithlatasha.com/",
    heroImage: "/screenshots/case-studies/livewithlatasha/desktop-home.webp",
    heroImageAlt: "Live With Latasha homepage hero",
    heroImageLink: "https://livewithlatasha.com/",
    cardImage: "/screenshots/case-studies/livewithlatasha/desktop-home.webp",
    cardWidth: 1200,
    cardHeight: 750,
    cardDescription: "Headless WordPress site powered by an Astro frontend.",
    cardResults: "A high-performance digital platform with full editorial control",
    cardTags: ["Astro", "Headless WP", "TypeScript"],
    designer: false,
    blocks: [
      {
        type: "image",
        id: "hero-break",
        src: "/screenshots/case-studies/livewithlatasha/desktop-about.webp",
        alt: "Live With Latasha about page",
        caption: "About page. Ideas that shape culture, strategies that move brands.",
        parallax: true,
        link: "https://livewithlatasha.com/about/",
      },
      {
        type: "text",
        id: "architecture",
        heading: "The best of both worlds",
        body: [
          "Most premium sites face a tradeoff: use a heavy CMS and sacrifice speed, or build a static site and sacrifice editorial control. We chose neither. The frontend is built in Astro, delivering lightning-fast static HTML, while the client manages all content through a familiar WordPress dashboard.",
          "When a new piece of content is published, a Cloudflare deploy hook triggers a build. The site fetches the latest data via REST API and generates a fresh static version. The visitor gets the speed of a static site; the client gets the power of WordPress.",
        ],
      },
      {
        type: "text-image",
        id: "editorial",
        heading: "The Latasha Index",
        body: [
          "A core requirement was a space for thought leadership on culture, media, and influence. The Latasha Index serves as an editorial journal where her team can seamlessly draft, categorize, and publish long-form perspectives.",
          "Because the backend is purely a content store, the CMS never worries about how the content looks. It simply passes structured data to the Astro frontend, which renders it beautifully according to the global design system.",
        ],
        image: {
          src: "/screenshots/case-studies/livewithlatasha/desktop-services.webp",
          alt: "Live With Latasha services page",
          caption: "Services page. Five distinct practice areas, filterable and scannable.",
          link: "https://livewithlatasha.com/services/",
        },
        imagePosition: "full",
      },
      {
        type: "text",
        id: "performance",
        heading: "Animation without the weight",
        body: [
          "To achieve a high-end editorial feel, we integrated GSAP for ScrollSmoother and ScrollTrigger effects. But unlike traditional sites where animations cause layout shifts and heavy payload penalties, this site renders a zero-JavaScript baseline.",
          "The animations run strictly in the browser on top of a static foundation, resulting in butter-smooth scrolling and reveals that never interfere with the initial page load speed.",
        ],
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 3,
        images: [
          { src: "/screenshots/case-studies/livewithlatasha/mobile-home.webp", alt: "Mobile homepage", caption: "Mobile home", link: "https://livewithlatasha.com/" },
          { src: "/screenshots/case-studies/livewithlatasha/mobile-about.webp", alt: "Mobile about page", caption: "Mobile about", link: "https://livewithlatasha.com/about/" },
          { src: "/screenshots/case-studies/livewithlatasha/mobile-services.webp", alt: "Mobile services page", caption: "Mobile services", link: "https://livewithlatasha.com/services/" },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Measurable outcomes",
        stats: [
          { value: "100", label: "PageSpeed Score", sublabel: "Perfect Lighthouse audit" },
          { value: "<0.5s", label: "First Paint", sublabel: "Instant page transitions" },
          { value: "100%", label: "CMS Autonomy", sublabel: "Complete editorial control" },
          { value: "0", label: "DB Latency", sublabel: "Static frontend architecture" }
        ]
      },
      {
        type: "quote",
        id: "closing",
        text: "The real success of a headless build isn't the technology stack. It's giving the client a platform that feels effortless to manage on the backend while delivering an uncompromising, premium experience on the frontend.",
      },
    ],
    nextSlug: "diamond-source",
  },

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  /* ATOM â€” Experiential Design Agency                             */
  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  {
    slug: "atomdsn",
    featured: true,
    status: "Live",
    projectCategory: "brands-studios",
    title: "Atom",
    tagline: "Redesigning an experiential agency into a bold, spatial architectural showcase.",
    intro: [
      "Atom is an experiential design and spatial production studio building brand activations, exhibitions, stages, and retail pop-ups for Martell, MultiChoice (AMVCA), HBO, Sky, Disney, Coca-Cola, and Hennessy. After outgrowing their original blue portfolio, they needed a sharper architectural digital flagship that reflected their fabrication-to-installation rigor.",
      "I designed and built the redesign in a focused one-week sprintâ€”pairing dark full-bleed hero framing with warm cream surfaces, cobalt-blue CTAs, GSAP ScrollTrigger choreography, and interactive Before/After comparisons preserved below so visitors can inspect the leap directly.",
    ],
    meta: {
      industry: "Creative Agency / Experiential Design",
      services: ["Web Redesign", "WordPress Development", "Elementor Pro", "GSAP Motion", "SEO"],
      date: "November 2026",
      duration: "1 week",
    },
    liveUrl: "https://atomdsn.com/",
    heroImage: "/screenshots/case-studies/atomdsn/redesign-desktop-home.webp",
    heroImageAlt: "Atom redesigned homepage hero showcasing experiential and spatial design",
    heroImageLink: "https://atomdsn.com/",
    cardImage: "/screenshots/case-studies/atomdsn/redesign-desktop-home.webp",
    cardWidth: 1440,
    cardHeight: 900,
    cardDescription: "Full agency redesign for an experiential spatial design studio.",
    cardResults: "1-week architectural redesign with 16 filterable works",
    cardTags: ["Web Design", "WordPress", "Elementor Pro", "GSAP"],
    designer: false,
    blocks: [
      {
        type: "before-after",
        id: "before-after-home",
        heading: "Homepage: Before & After",
        description: "Drag the handle or switch views to compare the original solid-blue hero against the redesigned dark-and-cobalt spatial stage.",
        before: {
          src: "/screenshots/case-studies/atomdsn/before-desktop-home.webp",
          alt: "Original Atom homepage with blue hero background",
          label: "Before",
        },
        after: {
          src: "/screenshots/case-studies/atomdsn/redesign-desktop-home.webp",
          alt: "Redesigned Atom homepage featuring architectural typography and 2026 showreel inset",
          label: "After â€” Redesign",
        },
        caption: "Homepage transformation: moving from a centered typography splash to an atmospheric showreel hero with bracketed actions and GSAP motion.",
      },
      {
        type: "text",
        id: "structure",
        heading: "From agency brochure to architectural system",
        body: [
          "The original build established clarity quickly, but its uniform blue surfaces didn't capture the physical scale of Atom's builds across Lagos and London. The redesign introduces a strict architectural visual language: black navigation bars, warm off-white gallery surfaces, and cobalt-blue conversion bands.",
          "Typography pairs solid uppercase display headings with outlined hollow accent words ('FROM RENDER TO REALITY', 'FOUR KINDS OF SPACE') and technical bracketed CTAs ('[ // START A PROJECT ]') driven by GSAP ScrollTrigger reveals.",
        ],
      },
      {
        type: "before-after",
        id: "before-after-works",
        heading: "Works Archive: Before & After",
        description: "Expanded the uncategorized 3-column project grid into a 16-project filterable archive across Activations, Exhibitions, Events, and Retail.",
        before: {
          src: "/screenshots/case-studies/atomdsn/before-desktop-works.webp",
          alt: "Original Atom Works grid",
          label: "Before",
        },
        after: {
          src: "/screenshots/case-studies/atomdsn/redesign-desktop-works.webp",
          alt: "Redesigned Atom Works archive with category filters",
          label: "After â€” Redesign",
        },
        caption: "Works index upgrade: interactive discipline filtering, client and year metadata, and direct case study links across 16 productions.",
      },
      {
        type: "text-image",
        id: "capabilities",
        heading: "Four disciplines, one team throughout",
        body: [
          "Instead of burying capabilities inside generic copy, the redesign introduces a dedicated Capabilities experience organized around four core spaces: Activations & Pop-ups, Exhibition Stands, Events & Stage Design, and Retail Displays & POS.",
          "Numbered sections ((01)â€“(05)), clear methodology steps, and separate positioning for direct brands versus partner agencies turn the site into a structured new-business funnel rather than a passive gallery.",
        ],
        image: {
          src: "/screenshots/case-studies/atomdsn/redesign-desktop-capabilities.webp",
          alt: "Atom redesigned Capabilities page",
          caption: "Capabilities page: structured four-discipline architecture and in-house factory positioning.",
          link: "https://atomdsn.com/capabilities/",
        },
        imagePosition: "full",
      },
      {
        type: "before-after",
        id: "before-after-case",
        heading: "Case Study Depth: Before & After",
        description: "Upgraded individual case pages like Martell Tower from simple banner + 3 cards into structured 5-stage production stories.",
        before: {
          src: "/screenshots/case-studies/atomdsn/before-desktop-martell-tower.webp",
          alt: "Original Martell Tower case page",
          label: "Before",
        },
        after: {
          src: "/screenshots/case-studies/atomdsn/redesign-desktop-martell-tower.webp",
          alt: "Redesigned Martell Tower case study with cobalt header and phase pills",
          label: "After â€” Redesign",
        },
        caption: "Flagship project page redesign: phase pills (Concept, Design, Build, Install) and sequential storytelling from Brief to Night.",
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 3,
        images: [
          { src: "/screenshots/case-studies/atomdsn/redesign-mobile-home.webp", alt: "Redesigned Atom mobile homepage", caption: "Mobile home (Redesign)", link: "https://atomdsn.com/" },
          { src: "/screenshots/case-studies/atomdsn/redesign-mobile-works.webp", alt: "Redesigned Atom mobile works archive", caption: "Mobile works", link: "https://atomdsn.com/works/" },
          { src: "/screenshots/case-studies/atomdsn/redesign-mobile-capabilities.webp", alt: "Redesigned Atom mobile capabilities", caption: "Mobile capabilities", link: "https://atomdsn.com/capabilities/" },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Measurable outcomes",
        stats: [
          { value: "1 week", label: "Redesign sprint", sublabel: "design & WordPress build" },
          { value: "16", label: "Filterable works", sublabel: "across 4 spatial disciplines" },
          { value: "5", label: "Story stages", sublabel: "Brief through Install" },
          { value: "<2s", label: "Page load time", sublabel: "WP Rocket + WebP pipeline" },
        ],
      },
      {
        type: "quote",
        id: "closing",
        text: "Keeping the before-and-after record side by side shows what a focused one-week redesign can unlock: the same fast WordPress foundation, elevated into a bold architectural system built for global brand pitches.",
      },
    ],
    nextSlug: "designed-spaces",
  },

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  /* CLAYTON PRINTS                                               */
  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  {
    slug: "clayton-prints",
    featured: true,
    status: "Live",
    projectCategory: "ecommerce",
    title: "Clayton Prints",
    tagline: "Building a WooCommerce store for printing equipment with 150+ SKUs across 8 product categories.",
    intro: [
      "Clayton Prints sells printing equipment and supplies. Cutting machines, heat presses, sublimation printers, DTF printers, vinyls, inks, accessories. The catalog is large, the audience is specific, and the conversion path needs to handle both hobbyists researching their first machine and businesses restocking consumables.",
      "The store runs on WooCommerce with a custom category architecture that maps the way printers actually shop, not the way the manufacturer categorizes. The result is a storefront that lets a first-time buyer find their starter bundle in three clicks and a returning customer reorder vinyl in one.",
    ],
    meta: {
      industry: "E-Commerce / Retail",
      services: ["WooCommerce Development", "Store Architecture", "Product Taxonomy", "Performance", "SEO"],
      date: "February 2026",
      duration: "3 weeks",
    },
    liveUrl: "https://claytonprints.com/",
    heroImage: "/screenshots/case-studies/clayton-prints/desktop-shop.webp",
    heroImageAlt: "Clayton Prints shop page with product grid",
    heroImageLink: "https://claytonprints.com/shop/",
    cardImage: "/screenshots/case-studies/clayton-prints/desktop-home.webp",
    cardWidth: 1440,
    cardHeight: 900,
    cardDescription: "E-commerce store with WooCommerce.",
    cardResults: "Organized 8+ product categories with a fast checkout flow",
    cardTags: ["WordPress", "WooCommerce", "E-Commerce"],
    designer: true,
    blocks: [
      {
        type: "image",
        id: "hero-break",
        src: "/screenshots/case-studies/clayton-prints/desktop-machines.webp",
        alt: "Clayton Prints machines category page",
        caption: "Machines category. Eight subcategories, 80+ products, all filterable by brand and use case.",
        parallax: true,
        link: "https://claytonprints.com/product-category/machines/",
      },
      {
        type: "text",
        id: "catalog",
        heading: "150+ SKUs, 8 categories, one storefront",
        body: [
          "The catalog spans machines, consumables, software, spare parts, and bundles. Each top-level category breaks down further. Machines has 14 subcategories (cutting, heat press, DTF, sublimation, laminators, engravers, embroidery, and more). Consumables has 8. The taxonomy had to mirror how buyers actually shop, not how the manufacturer organizes SKUs.",
          "The IA work happened before any product was loaded. We mapped every existing SKU to its ideal category path, identified gaps where products didn't fit, and restructured the menu so a visitor could reach any product in three clicks from the homepage.",
        ],
      },
      {
        type: "text-image",
        id: "shop-page",
        heading: "Shop page as the front door",
        body: [
          "The shop page is the highest-traffic entry point, not the homepage. Most visitors arrive from a Google search for a specific product category. The shop page surfaces filters prominently, lets visitors narrow by brand, subcategory, and price, and shows enough product detail in the grid that buyers can make a shortlist without clicking into each item.",
          "WooCommerce's default shop grid was customized to show product image, title, price, category badge, and a quick-add button. The filter sidebar was rebuilt from scratch because the default WooCommerce layered nav doesn't handle a taxonomy this deep.",
        ],
        image: {
          src: "/screenshots/case-studies/clayton-prints/desktop-shop.webp",
          alt: "Clayton Prints shop page with product grid and filters",
          caption: "Shop page with custom filter sidebar. 150+ products, filterable by 6 facets.",
          link: "https://claytonprints.com/shop/",
        },
        imagePosition: "full",
      },
      {
        type: "text",
        id: "bundles",
        heading: "Starter bundles as conversion anchors",
        body: [
          "First-time buyers don't know what they need. They know they want to start printing. The bundles section packages a cutting machine, heat press, vinyls, and accessories into a single purchase with a discount. This solves the analysis paralysis problem and increases average order value.",
        ],
      },
      {
        type: "image",
        id: "detail-break-2",
        src: "/screenshots/case-studies/clayton-prints/desktop-cutting-machines.webp",
        alt: "Clayton Prints cutting machines category",
        parallax: true,
        link: "https://claytonprints.com/product-category/machines/cutting-machines/",
      },
      {
        type: "text",
        id: "performance",
        heading: "WooCommerce at scale",
        body: [
          "150+ products with 6 facets of filtering is heavy on WooCommerce. The default query was hitting the database 47 times per page load. We added a custom indexing layer, moved product variations to lazy-loaded panels, and cached filter queries. Page weight came down from 4.2MB to 1.1MB.",
          "The result is a store that loads in 1.8 seconds on mobile 4G despite the catalog depth. The filter sidebar updates instantly without a full page reload.",
        ],
      },
      {
        type: "text",
        id: "process",
        heading: "Three weeks to launch",
        body: [
          "Week one was catalog architecture and WooCommerce setup. Week two was shop page, category templates, and bundle product type. Week three was performance optimization, payment gateway integration, and shipping rules. We launched with 150 SKUs pre-loaded and a content workflow that lets the store owner add new products without touching code.",
        ],
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 3,
        images: [
          { src: "/screenshots/case-studies/clayton-prints/mobile-home.webp", alt: "Clayton Prints mobile homepage", caption: "Mobile homepage", link: "https://claytonprints.com/" },
          { src: "/screenshots/case-studies/clayton-prints/mobile-shop.webp", alt: "Clayton Prints mobile shop", caption: "Mobile shop", link: "https://claytonprints.com/shop/" },
          { src: "/screenshots/case-studies/clayton-prints/mobile-machines.webp", alt: "Clayton Prints mobile machines", caption: "Mobile machines", link: "https://claytonprints.com/product-category/machines/" },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Measurable outcomes",
        stats: [
          { value: "150+", label: "Products loaded", sublabel: "across 8 categories" },
          { value: "1.8s", label: "Mobile load time", sublabel: "on 4G network" },
          { value: "47â†’8", label: "DB queries/page", sublabel: "after indexing" },
          { value: "3 clicks", label: "Time to product", sublabel: "from homepage" },
        ],
      },
      {
        type: "quote",
        id: "designer-quote",
        text: "Joel understood that an e-commerce store with 150 SKUs needs to feel as navigable as one with 10. The taxonomy work he did upfront is what made the entire storefront click.",
        attribution: "Mayowa Oduntan â€” UX Designer (thisismayor.webflow.io)",
      },
      {
        type: "quote",
        id: "closing",
        text: "A storefront is judged by how fast a buyer can find what they came for. Every product in this catalog is reachable in three clicks, and every filter facet is one that buyers actually use.",
      },
    ],
    nextSlug: "atomdsn",
  },

  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  /* EVAN MICKY PHOTOGRAPHY                                       */
  /* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
  {
    slug: "evan-micky",
    featured: true,
    status: "Live",
    projectCategory: "brands-studios",
    title: "Evan Micky Photography",
    tagline: "Building a documentary-style wedding photography portfolio with immersive galleries.",
    intro: [
      "Evan Micky is a wedding and portrait photographer with a documentary style. His previous site was a generic WordPress theme that didn't reflect the editorial quality of his work. The brief was to build a portfolio that felt like a print magazine, not a template.",
      "The result is an immersive portfolio with full-bleed image galleries, smooth transitions between shoots, and an inquiry flow that filters for fit before the conversation starts. Every page was designed around the photograph first, with text supporting the image rather than competing with it.",
    ],
    meta: {
      industry: "Photography / Creative",
      services: ["Web Design", "WordPress Development", "Gallery System", "Performance", "SEO"],
      date: "July 2026",
      duration: "2 weeks",
    },
    liveUrl: "https://evanmickyphotography.com/",
    heroImage: "/screenshots/case-studies/evan-micky/desktop-portfolio.webp",
    heroImageAlt: "Evan Micky Photography portfolio page",
    heroImageLink: "https://evanmickyphotography.com/portfolio/",
    cardImage: "/screenshots/evanmickyphotography.webp",
    cardWidth: 800,
    cardHeight: 500,
    cardDescription: "Documentary-style wedding photography portfolio.",
    cardResults: "Clean photo gallery with a direct booking system",
    cardTags: ["WordPress", "Portfolio", "Gallery", "SEO"],
    designer: false,
    blocks: [
      {
        type: "image",
        id: "hero-break",
        src: "/screenshots/case-studies/evan-micky/desktop-nengi-tobi.webp",
        alt: "Nengi and Tobi wedding portfolio page",
        caption: "Wedding story page. Each shoot gets its own dedicated long-form layout.",
        parallax: true,
        link: "https://evanmickyphotography.com/portfolio/nengi-tobi/",
      },
      {
        type: "text",
        id: "structure",
        heading: "Portfolio as long-form story",
        body: [
          "Most photographer portfolios are grid pages. Evan Micky's portfolio treats each wedding as a long-form photo essay. A full-bleed hero image opens the story, then the gallery unfolds in a curated sequence that mirrors how the day actually happened. The viewer scrolls through the morning prep, the ceremony, the portraits, the reception, not a random sample.",
          "Each shoot has its own URL for sharing, its own metadata for SEO, and its own inquiry context. A visitor arriving on the Nengi & Tobi page knows immediately whether Evan's style fits their wedding before they ever reach out.",
        ],
      },
      {
        type: "text-image",
        id: "portfolio-grid",
        heading: "Index page as gallery",
        body: [
          "The portfolio index surfaces three featured weddings with large images and a short headline. Visitors can click into any of them, or browse the broader portfolio categories: weddings, engagement sessions, portraits, family, newborn, and maternity.",
          "The categories aren't a dropdown menu, they're navigation cards on the index page itself. The portfolio reads as a curated magazine, not a folder structure.",
        ],
        image: {
          src: "/screenshots/case-studies/evan-micky/desktop-portfolio.webp",
          alt: "Evan Micky portfolio index page",
          caption: "Portfolio index. Featured weddings with navigation cards to category archives.",
          link: "https://evanmickyphotography.com/portfolio/",
        },
        imagePosition: "full",
      },
      {
        type: "text",
        id: "investment",
        heading: "Investment page as filter, not price list",
        body: [
          "The investment page does what most photographer pricing pages avoid: it qualifies leads without scaring them off. Instead of listing packages with prices, it tells the story of what's included, what makes the work different, and what to expect. The actual pricing is shared after an inquiry, not before.",
          "This filters out price shoppers who would never book anyway, and gives serious couples a reason to start a conversation. The inquiry form is short. Date, venue, what they're looking for. Two minutes to fill out, routed directly to Evan's inbox.",
        ],
      },
      {
        type: "image",
        id: "detail-break-2",
        src: "/screenshots/case-studies/evan-micky/desktop-investment.webp",
        alt: "Evan Micky investment page",
        parallax: true,
        link: "https://evanmickyphotography.com/investment/",
      },
      {
        type: "text",
        id: "performance",
        heading: "Heavy images, fast load",
        body: [
          "A photography portfolio is image-heavy by definition. Each wedding has 40-80 full-resolution images. Without an aggressive image strategy, the site would crawl. We implemented WebP conversion on upload, responsive srcsets at 5 breakpoints, lazy-loading below the fold, and a CDN with edge caching.",
          "The result is a site that loads a 40-image wedding story in 1.6 seconds on mobile 4G. The first image is visible within 600ms.",
        ],
      },
      {
        type: "text",
        id: "process",
        heading: "Two weeks to launch",
        body: [
          "Week one was the portfolio architecture: custom post type for shoots, gallery component, and the long-form story layout. Week two was the supporting pages (about, investment, contact, category archives) and the image pipeline. We launched with three weddings pre-loaded and a workflow that lets Evan publish a new shoot in under five minutes.",
        ],
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 3,
        images: [
          { src: "/screenshots/case-studies/evan-micky/mobile-home.webp", alt: "Evan Micky mobile homepage", caption: "Mobile home", link: "https://evanmickyphotography.com/" },
          { src: "/screenshots/case-studies/evan-micky/mobile-portfolio.webp", alt: "Evan Micky mobile portfolio", caption: "Mobile portfolio", link: "https://evanmickyphotography.com/portfolio/" },
          { src: "/screenshots/case-studies/evan-micky/mobile-nengi-tobi.webp", alt: "Evan Micky mobile wedding story", caption: "Mobile wedding story", link: "https://evanmickyphotography.com/portfolio/nengi-tobi/" },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Measurable outcomes",
        stats: [
          { value: "1.6s", label: "Mobile load time", sublabel: "40-image story" },
          { value: "600ms", label: "First image visible", sublabel: "on 4G" },
          { value: "5 min", label: "Publishing workflow", sublabel: "per new shoot" },
          { value: "3", label: "Featured weddings", sublabel: "at launch" },
        ],
      },
      {
        type: "quote",
        id: "closing",
        text: "A photography portfolio is judged by how the work feels, not how it's organized. The site was designed around the image first, with structure supporting the work rather than competing with it.",
      },
    ],
    nextSlug: "livewithlatasha",
  },

  {
    slug: "mediapool",
    featured: true,
    status: "Live",
    projectCategory: "corporate",
    title: "Mediapool",
    tagline: "Building a digital storefront for a leading Nigerian media buying agency.",
    intro: [
      "Mediapool is a Lagos-based media buying and planning agency with over a decade of campaign work for major Nigerian brands including Renmoney, Zedvance, CrusaderSterling Pensions, and Mixta Africa. Their existing site was dated, slow, and didn't do justice to the caliber of the work they were shipping for clients.",
      "This was a fresh build, not a redesign. I architected the site around the agency's campaign portfolio, with a campaign-first content structure that puts client work front and center and makes the case for Mediapool's expertise before a single word of marketing copy is read.",
    ],
    meta: {
      industry: "Media & Advertising",
      services: ["Web Design", "WordPress Development", "Content Architecture", "SEO", "Performance"],
      date: "April 2025",
      duration: "2 weeks",
    },
    liveUrl: "https://mediapool.ng/",
    heroImage: "/screenshots/case-studies/mediapool/desktop-works.webp",
    heroImageLink: "https://mediapool.ng/works/",
    heroImageAlt: "Mediapool campaign portfolio with the tagline Our work swims for itself",
    cardImage: "/screenshots/mediapool.webp",
    cardWidth: 800,
    cardHeight: 500,
    cardDescription: "Creative media buying and planning agency.",
    cardResults: "Media campaigns for 4+ major Nigerian brands",
    cardTags: ["WordPress", "Elementor", "Media", "SEO"],
    designer: true,
    blocks: [
      { type: "image", id: "hero-break", src: "/screenshots/case-studies/mediapool/desktop-renmoney.webp", alt: "Renmoney campaign case study with branded bus advertisement", caption: "Renmoney campaign detail. Out-of-home advertising for the finance sector.", parallax: true },
      { type: "text", id: "structure", heading: "Campaign-first, not services-first", body: [
        "The typical agency site leads with services and buries the portfolio three sections down. Mediapool's homepage opens with the client roster, immediately followed by a campaign grid that visitors can filter by client and medium. Services get a single clean section further down, treated as support material rather than the main event.",
        "For a media agency whose entire value proposition is making other brands look good online, the proof of competence is the work itself. Burying the work behind marketing copy would be fighting against the very thing the site is trying to sell.",
      ]},
      { type: "text-image", id: "campaign-case-studies", heading: "Campaign case studies", body: [
        "Each campaign gets its own dedicated detail page. Renmoney, Zedvance, CrusaderSterling Pensions, Mixta Africa. Every page is structured the same way: the brief, the medium, the execution, the outcome. Prospects land on a campaign that matches their industry and immediately see how Mediapool thinks.",
        "A custom post type means the agency can publish a new campaign case study without involving a developer. The campaign automatically appears on the works index, gets its own URL for sharing, and inherits the structured data needed to rank for long-tail queries like Renmoney media campaign Lagos.",
      ], image: { src: "/screenshots/case-studies/mediapool/desktop-renmoney.webp", alt: "Renmoney campaign case study page on Mediapool", caption: "Renmoney campaign case study. One of seven client-specific detail pages.", link: "https://mediapool.ng/works/renmoney/" }, imagePosition: "full" },
      { type: "text", id: "performance", heading: "Performance budget at 800KB", body: [
        "The hero uses an animated logo carousel instead of a heavy hero video. All campaign imagery is served as WebP via Cloudflare. The page weight budget was capped at 800KB on initial load, with the rest lazy-loading as the visitor scrolls.",
        "Post-launch, the site scored 93 on PageSpeed desktop and 77 on mobile. Up from 31 and 24 respectively on the legacy site.",
      ]},
      { type: "image", id: "detail-break-2", src: "/screenshots/case-studies/mediapool/desktop-services.webp", alt: "Mediapool services page with media planning, buying, and consultancy", parallax: true },
      { type: "text", id: "seo", heading: "SEO for long-tail queries", body: [
        "Individual campaign pages are structured to rank for long-tail queries like \"Renmoney media campaign Lagos\". Each campaign gets its own dedicated detail page with structured data for the brand, medium, and outcomes.",
      ]},
      { type: "text", id: "process", heading: "Four weeks to launch", body: [
        "Week one was content architecture. Weeks two and three were the homepage and template build. Week four was the campaign detail page template plus performance optimization. Within two months of launch they had added eleven new campaign entries without any development work.",
      ]},
      { type: "gallery", id: "gallery", columns: 3, images: [
        { src: "/screenshots/case-studies/mediapool/mobile-services.webp", alt: "Mediapool services on mobile", caption: "Mobile consultancy" },
        { src: "/screenshots/case-studies/mediapool/mobile-buying.webp", alt: "Mediapool media buying on mobile", caption: "Mobile media buying", link: "https://mediapool.ng/services/media-buying/" },
        { src: "/screenshots/case-studies/mediapool/mobile-consultancy.webp", alt: "Mediapool media consultancy on mobile", caption: "Mobile services" },
      ]},
      { type: "stats", id: "results", heading: "Measurable outcomes", stats: [
        { value: "93", label: "PageSpeed desktop", sublabel: "up from 31" },
        { value: "77", label: "PageSpeed mobile", sublabel: "up from 24" },
        { value: "1.0s", label: "LCP desktop", sublabel: "0 CLS, 0ms TBT" },
        { value: "2.4x", label: "Time-on-page", sublabel: "vs. legacy site" },
      ]},
      { type: "quote", id: "designer-quote", text: "The campaign portfolio isn't just a section on the site, it's the structural backbone. Joel understood that from day one and built the entire architecture around it.", attribution: "Mayowa Oduntan â€” UX Designer (thisismayor.webflow.io)" },
      { type: "quote", id: "closing", text: "The proof of competence is the work itself. Any site structure that buries the work behind marketing copy is fighting against the very thing it's trying to sell." },
    ],
    nextSlug: "clayton-prints",
  },

  {
    slug: "diamond-source",
    featured: false,
    status: "Live",
    projectCategory: "ecommerce",
    title: "Diamond Source Jewelers",
    tagline: "Contributing to a custom jewelry e-commerce experience for engagement rings and wedding bands.",
    intro: [
      "Diamond Source Jewelers is a Denver-based custom jeweler specializing in engagement rings, wedding bands, and lab-grown diamonds. The site runs on WooCommerce with a deep product taxonomy that lets shoppers filter by ring style, shape, stone type, and metal.",
      "I contributed to the project as a product upload specialist, working with the client to migrate their existing inventory into the new WooCommerce architecture. The work involved structuring product data, setting up variations, configuring attributes for filtering, and ensuring the catalog was complete and accurate before launch.",
    ],
    meta: {
      industry: "E-Commerce / Jewelry",
      services: ["Product Catalog Management", "WooCommerce", "Data Migration", "Quality Assurance"],
      date: "September 2022",
      duration: "2 weeks",
    },
    liveUrl: "https://www.diamondsourcejewelers.com",
    heroImage: "/screenshots/case-studies/diamond-source/desktop-engagement.webp",
    heroImageAlt: "Diamond Source engagement rings category page",
    heroImageLink: "https://www.diamondsourcejewelers.com/product-category/engagement-rings/",
    cardImage: "/screenshots/case-studies/diamond-source/desktop-engagement.webp",
    cardWidth: 1440,
    cardHeight: 900,
    cardDescription: "Custom jewelry e-commerce with deep taxonomy.",
    cardResults: "200+ products uploaded with 100% attribute coverage",
    cardTags: ["WooCommerce", "E-Commerce", "Data Migration"],
    designer: false,
    blocks: [
      { type: "image", id: "hero-break", src: "/screenshots/case-studies/diamond-source/desktop-lab-grown.webp", alt: "Diamond Source lab grown diamonds category", caption: "Lab grown diamonds category. One of several product taxonomies in the catalog.", parallax: true, link: "https://www.diamondsourcejewelers.com/product-category/lab-grown-diamonds/" },
      { type: "text", id: "catalog", heading: "A deep product taxonomy", body: [
        "The Diamond Source catalog isn't just a list of rings. It's a structured taxonomy that lets shoppers filter by ring style (solitaire, side stones, three stone, halo, twist shank, vintage), by shape (round, cushion, oval, emerald, radiant, pear, marquise), by stone type (mined or lab-grown), and by metal. Each product has multiple variation axes that need to be set up correctly for the filters to work.",
        "My role was to ensure every product in the catalog had the right attributes assigned. A ring listed as 'round solitaire' needed the style attribute set to 'solitaire' and the shape attribute set to 'round'. Missing or incorrect attributes meant the ring wouldn't appear in the right filter results, which directly impacted discoverability and sales.",
      ]},
      { type: "text-image", id: "engagement-rings", heading: "Engagement rings as the flagship category", body: [
        "Engagement rings are the highest-traffic category on the site. Most visitors arrive from Google searches for specific ring styles or shapes. The category page surfaces the filter sidebar prominently, shows product images large enough to evaluate the setting, and includes a quick-view that opens product details without a full page load.",
        "I worked through the entire engagement ring catalog, verifying that each ring had complete attribute data, correct variation pricing (for different metal and stone options), and high-quality product imagery that met the site's visual standards.",
      ], image: { src: "/screenshots/case-studies/diamond-source/desktop-engagement.webp", alt: "Diamond Source engagement rings category page", caption: "Engagement rings category. Filterable by style, shape, stone, and metal.", link: "https://www.diamondsourcejewelers.com/product-category/engagement-rings/" }, imagePosition: "full" },
      { type: "text", id: "lab-grown", heading: "Lab-grown diamond integration", body: [
        "Lab-grown diamonds are a growing segment of the market, and Diamond Source needed a dedicated category that positioned them alongside mined diamonds without creating confusion. The lab-grown category uses the same filter architecture as the mined diamond category, so shoppers can compare options side by side.",
        "Each lab-grown diamond product needed to be clearly labeled, have its certification data entered, and be linked to the correct shape and carat range for the filters to work correctly.",
      ]},
      { type: "image", id: "detail-break-2", src: "/screenshots/case-studies/diamond-source/desktop-wedding-bands.webp", alt: "Diamond Source wedding bands category", parallax: true, link: "https://www.diamondsourcejewelers.com/product-category/wedding-bands/" },
      { type: "text", id: "process", heading: "Two weeks of catalog work", body: [
        "The project ran for two weeks. Week one was engagement rings and wedding bands, the two highest-traffic categories. Week two was lab-grown diamonds, shapes, and the remaining catalog. Each product went through a verification checklist: attributes correct, variations priced, images uploaded and properly cropped, description complete, SEO title and meta description set.",
        "By launch, the catalog had over 200 products live with complete attribute data, ready for the filter architecture to surface them correctly.",
      ]},
      { type: "gallery", id: "gallery", columns: 3, images: [
        { src: "/screenshots/case-studies/diamond-source/mobile-home.webp", alt: "Diamond Source mobile homepage", caption: "Mobile home", link: "https://www.diamondsourcejewelers.com/" },
        { src: "/screenshots/case-studies/diamond-source/mobile-engagement.webp", alt: "Diamond Source mobile engagement rings", caption: "Mobile engagement", link: "https://www.diamondsourcejewelers.com/product-category/engagement-rings/" },
        { src: "/screenshots/case-studies/diamond-source/mobile-lab-grown.webp", alt: "Diamond Source mobile lab grown diamonds", caption: "Mobile lab grown", link: "https://www.diamondsourcejewelers.com/product-category/lab-grown-diamonds/" },
      ]},
      { type: "stats", id: "results", heading: "Measurable outcomes", stats: [
        { value: "200+", label: "Products uploaded", sublabel: "with complete attributes" },
        { value: "4", label: "Filter axes", sublabel: "style, shape, stone, metal" },
        { value: "2", label: "Weeks of catalog work", sublabel: "kickoff to launch" },
        { value: "100%", label: "Attribute coverage", sublabel: "at launch" },
      ]},
      { type: "quote", id: "closing", text: "An e-commerce catalog is only as good as its attribute data. Every filter that returns zero results is a lost sale. The work was unglamorous but essential, and the catalog was complete before launch." },
    ],
    nextSlug: "mediapool",
  },

  {
    slug: "designed-spaces",
    featured: true,
    status: "Live",
    projectCategory: "brands-studios",
    title: "Designed Spaces by Yemi",
    tagline: "Building a portfolio-driven website for an architecture firm that delivers end-to-end.",
    intro: [
      "Designed Spaces by Yemi (DSY) is an architecture firm that breaks the traditional architect mold. Most firms hand over drawings and walk away. DSY stays through planning approval, tender, construction, and handover, integrating architecture, project management, and green building consultancy under one roof.",
      "I built a WordPress site that leads with the firm's completed projects. The result is a portfolio-driven website that positions DSY as a full-service architecture practice, not just a design shop, and lets prospective clients see the range of work before they ever reach out.",
    ],
    meta: {
      industry: "Architecture / Construction",
      services: ["Web Design", "WordPress Development", "Portfolio Architecture", "SEO"],
      date: "May 2024",
      duration: "3 weeks",
    },
    liveUrl: "https://designedspacesbyyemi.com/",
    heroImage: "/screenshots/case-studies/designed-spaces/desktop-home.webp",
    heroImageAlt: "Designed Spaces by Yemi homepage hero",
    heroImageLink: "https://designedspacesbyyemi.com/",
    cardImage: "/screenshots/case-studies/designed-spaces/desktop-home.webp",
    cardWidth: 1440,
    cardHeight: 900,
    cardDescription: "Architecture firm portfolio, 12+ projects.",
    cardResults: "Portfolio showcasing 12+ landmark architectural projects",
    cardTags: ["Web Design", "WordPress", "Portfolio", "SEO"],
    designer: false,
    blocks: [
      { type: "image", id: "hero-break", src: "/screenshots/case-studies/designed-spaces/desktop-cases.webp", alt: "Designed Spaces cases portfolio", caption: "Cases portfolio. Each case gets its own detail page.", parallax: true, link: "https://designedspacesbyyemi.com/cases/" },
      { type: "text", id: "positioning", heading: "End-to-end delivery as differentiator", body: [
        "Most architecture firms position themselves as design specialists. DSY's differentiator is that they stay through the entire project lifecycle, from feasibility studies through construction handover. The site needed to communicate this without sounding like a generic full-service pitch.",
        "The homepage leads with the tagline 'We don't just design buildings. We deliver them.' The services section breaks down the full scope: feasibility studies, architectural design, consultancy, project management, and renovations. A visitor can see in 30 seconds that DSY is not just a design shop.",
      ]},
      { type: "text-image", id: "projects", heading: "Projects as proof", body: [
        "The cases portfolio showcases 12+ completed works including AG Heights, The Earl of Ilabere, NF 1, Project Indulgence, Cedar Shore, and Baylad Mews. Each case gets its own detail page with hero imagery, project brief, scope, and outcomes.",
        "The projects are categorized by type (residential, commercial, multi-family) so visitors can filter to what's relevant to their needs. A prospective residential client doesn't have to scroll through commercial work to find relevant examples.",
      ], image: { src: "/screenshots/case-studies/designed-spaces/desktop-cases.webp", alt: "Designed Spaces cases portfolio grid", caption: "Cases portfolio. 12+ completed works, filterable by type.", link: "https://designedspacesbyyemi.com/cases/" }, imagePosition: "full" },
      { type: "text", id: "services", heading: "Services as navigation, not brochure", body: [
        "The firm offers five core services: feasibility studies, architectural design, consultancy, project management, and renovations/retrofits/upgrades. Each service is a navigation card on the services page, not a paragraph of marketing copy. Visitors can scan the full range in seconds and click into any service for more detail.",
      ]},
      { type: "image", id: "detail-break-2", src: "/screenshots/case-studies/designed-spaces/desktop-about.webp", alt: "Designed Spaces about page", parallax: true, link: "https://designedspacesbyyemi.com/about-us/" },
      { type: "text", id: "performance", heading: "Heavy imagery, fast load", body: [
        "An architecture portfolio is image-heavy by definition. Each project has 10-20 high-resolution photography shots. We implemented WebP conversion, responsive srcsets, lazy-loading, and a CDN with edge caching. The result is a site that loads a 15-image project page in under 2 seconds on mobile 4G.",
      ]},
      { type: "text", id: "process", heading: "Three weeks to launch", body: [
        "Week one was the portfolio architecture: custom post type for projects, gallery component, and the project detail page layout. Week two was the supporting pages (about, services, contact) and the project filtering system. Week three was performance optimization, image pipeline, and SEO setup.",
      ]},
      { type: "gallery", id: "gallery", columns: 3, images: [
        { src: "/screenshots/case-studies/designed-spaces/mobile-home.webp", alt: "Designed Spaces mobile homepage", caption: "Mobile home", link: "https://designedspacesbyyemi.com/" },
        { src: "/screenshots/case-studies/designed-spaces/mobile-cases.webp", alt: "Designed Spaces mobile cases", caption: "Mobile cases", link: "https://designedspacesbyyemi.com/cases/" },
        { src: "/screenshots/case-studies/designed-spaces/mobile-contact.webp", alt: "Designed Spaces mobile contact", caption: "Mobile contact", link: "https://designedspacesbyyemi.com/contact/" },
      ]},
      { type: "stats", id: "results", heading: "Measurable outcomes", stats: [
        { value: "12+", label: "Projects showcased", sublabel: "completed works" },
        { value: "5", label: "Services surfaced", sublabel: "as navigation cards" },
        { value: "<2s", label: "Mobile load time", sublabel: "15-image project page" },
        { value: "3 weeks", label: "Build time", sublabel: "kickoff to launch" },
      ]},
      { type: "quote", id: "closing", text: "An architecture firm's portfolio is the proof of competence. The site was designed to surface the work first, with the full-service positioning supporting it rather than competing with it." },
    ],
    nextSlug: "aether-vox",
  },
  {
    slug: "aether-vox",
    featured: false,
    category: "lab",
    projectCategory: "lab",
    status: "Live",
    title: "AETHER-VOX / AETHER-RUN",
    tagline: "Zero-dependency Rust/WASM voxel engine, real-time WGSL raytracer, 120Hz parkour course, and P2P WebRTC co-op.",
    intro: [
      "What happens if you throw away Three.js, Babylon, physics crates, audio assets, and backend servers â€” and build an infinite destructible voxel engine and playable arcade parkour game straight from first principles?",
      "AETHER-VOX compiles a #![no_std] Rust core (custom arena/ring allocators, 3D Simplex noise, Wave Function Collapse ruins, 64-bit binary greedy mesher, flood-fill fracture physics, and a sparse 3D brickmap) into a 120.7 KiB WebAssembly binary paired with raw WebGPU/WGSL shaders, procedural WebAudio, and serverless WebRTC peer-to-peer co-op.",
    ],
    meta: {
      industry: "Personal R&D / Game Engine",
      services: ["Rust & WebAssembly", "Raw WebGPU / WGSL", "Physics & Raytracing", "WebRTC P2P Multiplayer", "Procedural WebAudio"],
      date: "December 2026",
      duration: "Personal Lab",
    },
    liveUrl: "https://aether-vox-webgpu.vercel.app/",
    heroImage: "/screenshots/case-studies/aether-vox/hero-vista.webp",
    heroImageLink: "https://aether-vox-webgpu.vercel.app/",
    heroImageAlt: "AETHER-RUN sky-ruin shortcut arch exploding into dynamic voxel debris in WebGPU",
    cardImage: "/screenshots/aethervox.webp",
    cardWidth: 800,
    cardHeight: 450,
    cardDescription: "Zero-dep Rust/WASM + raw WebGPU voxel engine, parkour course, and P2P co-op.",
    cardResults: "120.7 KiB WASM core, 37.8Ã— mesh compression, 0 external runtime dependencies",
    cardTags: ["Rust/WASM", "WebGPU", "WebRTC"],
    designer: false,
    blocks: [
      {
        type: "image",
        id: "sky-course",
        src: "/screenshots/case-studies/aether-vox/desktop-sky-course.webp",
        alt: "Floating Wave Function Collapse sky-ruin wall-run corridor in AETHER-RUN",
        caption: "AETHER-RUN sky-ruin corridor. Twin wall-run panels, glowing cyan launch pads, destructible shortcut walls, and holographic ghost replays.",
        parallax: true,
        link: "https://aether-vox-webgpu.vercel.app/",
      },
      {
        type: "text",
        id: "zero-dep-core",
        heading: "Zero external dependencies, 120.7 KiB compiled core",
        body: [
          "Both Cargo.toml and package.json carry zero runtime libraries â€” every matrix, quaternion, PRNG, allocator, 3D Simplex gradient, and WGSL shader is authored from scratch. Moving static arena sentinels into zero-initialized .bss shrank the release WASM binary 88.6Ã— down from 7.56 MiB to ~87 KiB before adding parkour physics (now 120.7 KiB total).",
          "Chunks pack vertex positions, normals, baked corner ambient occlusion, material IDs, and light levels into 64-bit integers (8 bytes per vertex vs. 44 bytes uncompressed). Paired with binary greedy meshing, flat 32Ã—32 chunks compress down to a single quad (1,024Ã— face reduction) and dense ruin chunks average 24â€“38Ã— cube-to-quad compression.",
        ],
      },
      {
        type: "text-image",
        id: "raytracing-destruction",
        heading: "Real-time GPU brickmap raytracing & chain-reaction collapses",
        body: [
          "Alongside the greedy-meshed rasterizer, the Rust core maintains a 2-level sparse 8Ã—8Ã—8 3D brickmap uploaded straight to WebGPU storage buffers. A custom WGSL compute shader runs 3D DDA traversal for pixel-accurate sunlight shadows, single-bounce global illumination, and glossy water/crystal reflections â€” updating in real time as ruins explode.",
          "Blasting a pillar or shortcut wall runs a bounded BFS flood-fill to detect detached overhangs and bridges, converting unsupported stone clusters into tumbling rigid-body debris with angular momentum that bounces, clatters via procedural WebAudio, and re-solidifies back into the live voxel grid once resting.",
        ],
        image: {
          src: "/screenshots/case-studies/aether-vox/desktop-explosion.webp",
          alt: "Seismic blast shattering a stone tower under Ultra GPU raytraced global illumination",
          caption: "Ultra preset. 283 simultaneous tumbling debris blocks and live 3D brickmap sync.",
          link: "https://aether-vox-webgpu.vercel.app/",
        },
        imagePosition: "right",
      },
      {
        type: "text",
        id: "parkour-and-modes",
        heading: "120Hz parkour movement & anti-clip camera",
        body: [
          "AETHER-RUN decouples player physics from display frame rate using a fixed 1/120s accumulator with smooth render interpolation, 0.55-voxel auto-step-up, 150ms coyote time, jump buffering, crouch-sliding with slope momentum, wall-running & wall-jumping, and a directional air-dash. The 1.8Ã—0.6 collider locks eye height at +1.62 with [-85Â°, +85Â°] pitch clamping, 0.08 near-plane, and a 6-axis 0.12 skin-width buffer so the camera never slices through walls or floors.",
          "Three playable modes run on the same deterministic world seed: Speedrun Parkour (7 floating WFC sky-ruin islands, split deltas, localStorage PBs, and a Holographic Ghost Runner), Free Sandbox (5-slot physics arsenal including Gravity Vortex Orbs, 3-wide bridge extrusion, Thermal Slicer beam, and Thruster Jetpack), and Relic Hunt Arcade (6 glowing Relic Cores guarded by patrolling Sentinel Drones).",
        ],
      },
      {
        type: "text-image",
        id: "coop-webrtc",
        heading: "Zero-server WebRTC peer-to-peer co-op",
        body: [
          "Multiplayer runs directly between browsers with zero paid backend servers. A host-star WebRTC mesh uses dual DataChannels â€” unreliable unordered at 20 Hz for smooth interpolated player transforms, and reliable ordered for deterministic craters, bridges, and Relic Core pickups.",
          "Room invites compress SDP offers with native deflate-raw into copy-paste codes and shareable ?room=...&seed=...#offer=... URLs. Remote players render as 14-part articulated voxel mech avatars with glowing visors, animated legs, jetpack exhaust plumes, and distance-faded floating nameplates.",
        ],
        image: {
          src: "/screenshots/case-studies/aether-vox/desktop-coop.webp",
          alt: "Two-player WebRTC co-op showing articulated cyan voxel mech avatar and nameplate",
          caption: "2-tab WebRTC loopback. 0.000m transform sync error with shared crater & Relic Core state.",
          link: "https://aether-vox-webgpu.vercel.app/",
        },
        imagePosition: "left",
      },
      {
        type: "gallery",
        id: "gallery",
        columns: 2,
        images: [
          {
            src: "/screenshots/case-studies/aether-vox/desktop-mode-select.webp",
            alt: "AETHER-RUN mode select overlay over blurred floating sky-ruins",
            caption: "Speedrun Parkour & Free Sandbox expedition picker",
            link: "https://aether-vox-webgpu.vercel.app/",
          },
          {
            src: "/screenshots/case-studies/aether-vox/mobile-touch.webp",
            alt: "Responsive mobile touch controls with virtual thumbstick and quick-preset pill",
            caption: "Mobile touch controls (390Ã—844) with Lowâ€“Ultra presets",
            link: "https://aether-vox-webgpu.vercel.app/",
          },
        ],
      },
      {
        type: "stats",
        id: "results",
        heading: "Verified benchmarks & tests",
        stats: [
          { value: "120.7 KB", label: "WASM binary", sublabel: "Rust #![no_std] release" },
          { value: "37.8Ã—", label: "Mesh compression", sublabel: "64-bit binary greedy" },
          { value: "24 / 24", label: "Cargo tests", sublabel: "WFC, mesh, physics & RT" },
          { value: "0", label: "WebGPU errors", sublabel: "Verified across 4 presets" },
        ],
      },
      {
        type: "quote",
        id: "closing",
        text: "Building every layer yourself â€” noise, allocators, meshers, raytracing, audio, and P2P netcode â€” turns performance budgets from guesswork into engineering craft.",
      },
    ],
    nextSlug: "hms-ledger",
  },
  {
    slug: "hms-ledger",
    featured: false,
    category: "lab",
    projectCategory: "lab",
    status: "Live",
    title: "H.M.S. Ledger",
    tagline: "Borrow-checked BrassCâ†’WASM compiler, 7-worker Raft consensus, PoincarÃ©-ball hyperbolic raymarcher, and lock-free AudioWorklet.",
    intro: [
      "What does an 1889 Victorian Admiralty pneumatic-tube control desk look like when every single subsystem â€” compiler, binary emitter, consensus protocol, non-Euclidean shader, and audio DSP â€” is written from scratch with zero runtime dependencies?",
      "H.M.S. Ledger compiles BrassC (a statically typed, borrow-checked Victorian telegraph language) directly into raw MVP WebAssembly bytecode, replicates compiled tariffs across 7 isolated WebWorker Raft nodes over MessageChannel chaos routing, renders an Escher-style PoincarÃ©-ball brass cathedral in raw WebGL2 GLSL, and drives procedural boiler steam and clockwork foley through a lock-free SharedArrayBuffer AudioWorklet.",
    ],
    meta: {
      industry: "Personal R&D / Distributed Systems",
      services: ["Compiler & Raw WASM", "Raft Consensus (WebWorkers)", "WebGL2 Hyperbolic Raymarching", "SharedArrayBuffer AudioWorklet", "Deterministic Fuzzing"],
      date: "December 2026",
      duration: "Personal Lab",
    },
    liveUrl: "https://hms-ledger.vercel.app/",
    heroImage: "/screenshots/case-studies/hms-ledger/hero-cathedral.webp",
    heroImageLink: "https://hms-ledger.vercel.app/",
    heroImageAlt: "H.M.S. Ledger Admiralty control desk with WebGL2 hyperbolic brass cathedral and live WAT/Hex disassembler",
    cardImage: "/screenshots/hmsledger.webp",
    cardWidth: 800,
    cardHeight: 450,
    cardDescription: "Zero-dep BrassCâ†’WASM compiler, 7-worker Raft consensus, and WebGL2 hyperbolic raymarcher.",
    cardResults: "500/500 fuzz tests, raw .wasm emitter, SAB AudioWorklet, 0 external deps",
    cardTags: ["BrassC/WASM", "Raft", "WebGL2"],
    designer: false,
    blocks: [
      {
        type: "image",
        id: "waterfall-trace",
        src: "/screenshots/case-studies/hms-ledger/desktop-waterfall.webp",
        alt: "Live RPC message-sequence waterfall showing AppendEntries heartbeats across seven London stations",
        caption: "Royal Pneumatic Post waterfall. Real RequestVote, AppendEntries, and InstallSnapshot packets flowing across 7 isolated WebWorkers.",
        parallax: true,
        link: "https://hms-ledger.vercel.app/",
      },
      {
        type: "text",
        id: "brassc-compiler",
        heading: "BrassC â†’ raw WebAssembly binary, zero toolchain libraries",
        body: [
          "Without wabt, binaryen, assemblyscript, or LLVM, the TypeScript pipeline runs lexer, recursive-descent parser with panic-mode recovery, static type checker, lexical borrow checker (&T, &mut T, move/drop, dangling-borrow rejection), LEB128/IEEE-754 encoder, and raw MVP .wasm emitter straight into a Uint8Array with magic header 00 61 73 6d.",
          "A mutable $sp linear-memory frame pointer global supports recursive borrows in real memory via i32/f64 load/store instructions. Every compile simultaneously runs a binary-to-WAT disassembler so users inspect decoded (module ...) instructions and section-annotated hex rows side by side.",
        ],
      },
      {
        type: "text-image",
        id: "borrow-diagnostics",
        heading: "Scoped borrow checker with inline telegraph diagnostics",
        body: [
          "Taking BORROW_MUT while a shared BORROW is active, mutating a STAMP_DUTY binding, reading after MOVE/DROP, or returning a local reference immediately halts compilation with wavy crimson squiggles, gutter markers, and exact line/column diagnostics.",
          "The 500-case deterministic fuzzer generated 260 valid programs (all verified through WebAssembly.validate and live instantiation) and 240 malformed or borrow-violating ASTs (all failing cleanly with structured diagnostics and zero compiler crashes).",
        ],
        image: {
          src: "/screenshots/case-studies/hms-ledger/desktop-borrow-error.webp",
          alt: "BrassC editor highlighting borrow-checker errors with red squiggles and structured diagnostic cards",
          caption: "Live borrow-checker faults caught before emitting .wasm bytecode.",
          link: "https://hms-ledger.vercel.app/",
        },
        imagePosition: "right",
      },
      {
        type: "text-image",
        id: "raft-and-audio",
        heading: "7-worker Raft consensus, PoincarÃ© raymarching & lock-free audio",
        body: [
          "The exact same transport-agnostic RaftNode state machine powers both the 7 browser WebWorkers (WHITEHALL through PADDINGTON) and the deterministic Node safety proofs. Users can fog any station to force leader re-election, inject 0â€“60% packet loss or Byzantine clock drift, kill the leader, and scrub committed history non-destructively with chained FNV-1a state hashes.",
          "Visuals bend rays along curved PoincarÃ©-ball geodesics via RK2 integration and 4-iteration orthogonal sphere inversions, shading 7 brass pressure gauges connected by copper tubes carrying RPC capsules. COOP/COEP headers enable crossOriginIsolated SharedArrayBuffer audio driving boiler steam, pneumatic thwump arrivals, and polyrhythmic escapement chimes inside an allocation-free AudioWorkletProcessor.",
        ],
        image: {
          src: "/screenshots/case-studies/hms-ledger/desktop-converged.webp",
          alt: "Healed 7-station Raft cluster with BORROW_AUDIT 168-byte WASM replicated to commit index 2",
          caption: "Post-partition heal. Quorum restored to 7/7 with BORROW_AUDIT (168 B) executed deterministically across every station.",
          link: "https://hms-ledger.vercel.app/",
        },
        imagePosition: "left",
      },
      {
        type: "stats",
        id: "results",
        heading: "Verified benchmarks & safety proofs",
        stats: [
          { value: "500 / 500", label: "BrassC fuzz cases", sublabel: "260 valid WASM, 240 faults" },
          { value: "7 Nodes", label: "WebWorker Raft", sublabel: "40% drop & kill proofs" },
          { value: "13 / 13", label: "node:test suites", sublabel: "Election, Log & SM safety" },
          { value: "0", label: "External deps", sublabel: "Native Node 24 + COOP/COEP" },
        ],
      },
      {
        type: "quote",
        id: "closing",
        text: "Running a hand-emitted borrow-checked .wasm binary through seven isolated Raft workers while bending rays through hyperbolic space makes every abstraction boundary visible at once.",
      },
    ],
    nextSlug: "chrono-bureaucrat",
  },
  {
    slug: "chrono-bureaucrat",
    featured: false,
    category: "lab",
    projectCategory: "lab",
    status: "Live",
    title: "Chrono-Bureaucrat",
    tagline: "Zero-dependency AcornScript esoteric VM, raw WebGL2 4D tesseract with 250 rigid-body squirrels, and WebAudio baroque synth.",
    intro: [
      "What happens when you turn a real-time 4D physics sandbox into a live coding tax-audit game where every programming keyword is a passive-aggressive bureaucratic form code?",
      "Chrono-Bureaucrat pairs a Turing-complete esoteric language (AcornScript â€” complete with lexer, panic-recovery parser, lexical closures/upvalues, big-endian bytecode compiler, hex-dump viewer, and gas-limited stack VM) with a raw WebGL2 4D tesseract simulating 250 instanced fedora-wearing squirrels under inverted gravity and a procedural WebAudio baroque harpsichord.",
    ],
    meta: {
      industry: "Personal R&D / Creative Coding & VM",
      services: ["Esoteric Language & Stack VM", "Raw WebGL2 / GLSL ES 3.00", "4D Math & Rigid-Body Physics", "Procedural WebAudio Synthesis", "Zero-Dependency Architecture"],
      date: "December 2026",
      duration: "Personal Lab",
    },
    liveUrl: "https://chrono-bureaucrat.vercel.app/",
    heroImage: "/screenshots/case-studies/chrono-bureaucrat/hero-chamber.webp",
    heroImageLink: "https://chrono-bureaucrat.vercel.app/",
    heroImageAlt: "Chrono-Bureaucrat split-screen workbench with 4D glowing tesseract, fedora-wearing squirrels, AcornScript editor, and live bytecode hex dump",
    cardImage: "/screenshots/chronobureaucrat.webp",
    cardWidth: 800,
    cardHeight: 450,
    cardDescription: "Zero-dep esoteric AcornScript VM, raw WebGL2 4D tesseract, and WebAudio baroque synth.",
    cardResults: "250 rigid-body squirrels, 4D hypercube shaders, 26/26 deterministic tests",
    cardTags: ["AcornScript", "WebGL2", "WebAudio"],
    designer: false,
    blocks: [
      {
        type: "image",
        id: "baseline-chamber",
        src: "/screenshots/case-studies/chrono-bureaucrat/desktop-baseline.webp",
        alt: "Chrono-Bureaucrat running BASELINE AcornScript statute with 250 instanced squirrels in a rotating 4D tesseract",
        caption: "4D Containment Chamber IV. Real 6-plane SO(4) tesseract rotation projected to 3D with W-depth color tinting and vertex shockwave rings.",
        parallax: true,
        link: "https://chrono-bureaucrat.vercel.app/",
      },
      {
        type: "text",
        id: "acornscript-vm",
        heading: "AcornScript: passive-aggressive form codes compiled to real bytecode",
        body: [
          "Every control structure uses bureaucratic syntax: EXHIBIT (let), STIPULATION (const), FORM_1040B (while), SCHEDULE_C (for), REDACT_LINE_9 (if), ADDENDUM_B (else), SUBPOENA (function), REMIT_TO_TREASURY (return), and NOTARIZE (output). Programs compile into a single contiguous big-endian Uint8Array chunk covering 40 numeric opcodes (0x01â€“0x28) including lexical closures and loop-variable upvalue capture.",
          "Because players hot-patch code while the 90-second Timeline Collapse clock ticks down, the stack VM enforces strict sandboxing: a 10,000-step gas cap raises ERR_INFINITE_FILING_LOOP, stack/call-depth caps raise ERR_STACK_OVERFLOW_OF_FORMS, and every fault resets VM frames cleanly so the simulation never stalls.",
        ],
      },
      {
        type: "text-image",
        id: "diagnostics-ui",
        heading: "Live deficiency stamping & instant error recovery",
        body: [
          "A tokenizer-driven mirror editor disables font ligatures for crisp literal operator alignment and flags every lex, parse, or compile fault directly in the line gutter while stamping a diagonal crimson DEFICIENCY seal over the draft.",
          "Presets let visitors switch immediately between a lenient BASELINE statute, a winning SCHEDULE_C compounding surcharge (AGGRESSIVE), a gravity-bending SUBPOENA rebate (AMNESTY), and a broken intern draft demonstrating multi-phase recovery.",
        ],
        image: {
          src: "/screenshots/case-studies/chrono-bureaucrat/desktop-deficiency.webp",
          alt: "Diagonal red DEFICIENCY stamp and six structured AcornScript diagnostic cards",
          caption: "Multi-phase compiler recovery reporting 6 lex/parse deficiencies in a single pass.",
          link: "https://chrono-bureaucrat.vercel.app/",
        },
        imagePosition: "right",
      },
      {
        type: "text-image",
        id: "webgl-and-audio",
        heading: "Raw WebGL2 instancing & velocity-shifted baroque harpsichord",
        body: [
          "Seven GLSL ES 3.00 shader programs render the obsidian microfiche grid, glowing W-tinted tesseract ribbon edges, octahedral vertex nodes, expanding shockwaves, and 250 instanced procedural 3D squirrels paired with a separate instanced draw pass for tiny noir fedoras with ribbon bands.",
          "Every vertex collision emits a real AuditEvent that runs the active AcornScript policy, flashes the colliding corner, updates squirrel compliance colors live, and triggers a WebAudio mechanical typewriter clack and carriage-return bell pitch-shifted by collision velocity over a D-minor two-part baroque harpsichord sequencer.",
        ],
        image: {
          src: "/screenshots/case-studies/chrono-bureaucrat/desktop-equilibrium.webp",
          alt: "EQUILIBRIUM CERTIFIED: DEFICIT EXTINGUISHED victory overlay after clearing 12,000 acorns",
          caption: "Equilibrium Certified. Filing the AGGRESSIVE patch clears 12,000 acorns before Timeline Collapse.",
          link: "https://chrono-bureaucrat.vercel.app/",
        },
        imagePosition: "left",
      },
      {
        type: "stats",
        id: "results",
        heading: "Verified invariants & tests",
        stats: [
          { value: "250", label: "Rigid-body units", sublabel: "Instanced squirrels + fedoras" },
          { value: "40", label: "VM opcodes", sublabel: "Closures, gas & stack guards" },
          { value: "26 / 26", label: "node:test checks", sublabel: "SO(4), physics & VM recovery" },
          { value: "0", label: "External deps", sublabel: "Pure native browser ESM" },
        ],
      },
      {
        type: "quote",
        id: "closing",
        text: "Zero frameworks force you to respect every matrix, opcode, and oscillator â€” and make an absurd premise run instantaneously in any browser tab.",
      },
    ],
    nextSlug: "elin-group",
  },
];

export function getFeaturedCaseStudies(): CaseStudy[] {
  return CASE_STUDIES.filter((cs) => cs.featured);
}

export function getNextFeaturedCaseStudy(slug: string): CaseStudy | undefined {
  const featured = getFeaturedCaseStudies();
  const idx = featured.findIndex((cs) => cs.slug === slug);
  if (idx === -1) return undefined;
  return featured[(idx + 1) % featured.length];
}

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug);
}

export function getAllCaseStudySlugs(): string[] {
  return CASE_STUDIES.map((cs) => cs.slug);
}

export function getProjectCategoryMeta(id: ProjectCategoryId): ProjectCategoryMeta {
  return PROJECT_CATEGORIES.find((cat) => cat.id === id) ?? PROJECT_CATEGORIES[0];
}
