import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import {
  AUTHOR_NAME,
  PERSON_ID,
  SITE_URL,
  buildBreadcrumb,
} from "@/lib/seo";

const title = "Contact Joel Akinlosotu — Start Your Next Web Project";
const description =
  "Available for freelance WordPress, WooCommerce, and Next.js projects worldwide. Share your goals, timeline, and budget to receive a reply within 24 hours.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title,
    description,
    url: `${SITE_URL}/contact`,
    type: "website",
    images: [
      {
        url: `${SITE_URL}/og/contact.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Contact Joel Akinlosotu — Start Your Next Web Project",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [`${SITE_URL}/og/contact.png`],
  },
};

const contactPageSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": `${SITE_URL}/contact#webpage`,
  url: `${SITE_URL}/contact`,
  name: title,
  description,
  inLanguage: "en",
  mainEntity: {
    "@id": PERSON_ID,
  },
};

const breadcrumbSchema = buildBreadcrumb([
  { name: "Home", path: "/" },
  { name: "Contact", path: "/contact" },
]);

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd schema={contactPageSchema} />
      <JsonLd schema={breadcrumbSchema} />
      {children}
    </>
  );
}
