import { execSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { CASE_STUDIES } from "@/data/case-studies";
import { SITE_URL, toIsoMonthDate } from "@/lib/seo";

function getLatestCommitDate(): Date {
  try {
    const iso = execSync("git log -1 --format=%cI", {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (iso) {
      const parsed = new Date(iso);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  } catch {
    // Fallback when .git is unavailable
  }
  return new Date();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteLastModified = getLatestCommitDate();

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
