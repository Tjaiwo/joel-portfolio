import type { MetadataRoute } from "next";
import { CASE_STUDIES } from "@/data/case-studies";
import { SITE_LAST_UPDATE, SITE_URL, toIsoMonthDate } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteLastModified = new Date(SITE_LAST_UPDATE);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: siteLastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/archive`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: siteLastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: siteLastModified,
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  const caseStudyPages: MetadataRoute.Sitemap = CASE_STUDIES.map((cs) => ({
    url: `${SITE_URL}/projects/${cs.slug}`,
    lastModified: new Date(toIsoMonthDate(cs.meta.date)),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...staticPages, ...caseStudyPages];
}
