import type { MetadataRoute } from "next";
import { listSitesForSitemap } from "@/server/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const sites = await listSitesForSitemap();

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...sites.map((site) => ({
      url: `${baseUrl}/s/${site.slug}`,
      lastModified: new Date(site.updatedAt),
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];
}
