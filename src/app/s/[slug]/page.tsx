import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewShell } from "@/components/site/PreviewShell";
import {
  getActiveSiteBrief,
  getSiteBySlug,
  listSiteBriefVersions,
} from "@/server/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const site = await getSiteBySlug(slug);
  if (!site) {
    return { title: "Site Not Found | Dhanvera Sites" };
  }

  const active = await getActiveSiteBrief(site.id);
  const brief = active?.briefDoc?.brief;

  if (!brief) {
    return {
      title: `${site.businessName} | Preview`,
      description: `Preview business website for ${site.businessName}`,
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const hero = brief.sections.find((s) => s.type === "hero");
  const logoUrl =
    typeof hero?.content.logoUrl === "string" ? hero.content.logoUrl : undefined;

  return {
    title: brief.seo.title,
    description: brief.seo.metaDescription,
    keywords: brief.seo.keywords,
    openGraph: {
      title: brief.seo.title,
      description: brief.seo.metaDescription,
      type: "website",
      url: `${baseUrl}/s/${site.slug}`,
      ...(logoUrl ? { images: [{ url: logoUrl }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: brief.seo.title,
      description: brief.seo.metaDescription,
    },
  };
}

export default async function SitePreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = await getSiteBySlug(slug);
  if (!site) {
    notFound();
  }

  const [active, versions] = await Promise.all([
    getActiveSiteBrief(site.id),
    listSiteBriefVersions(site.id),
  ]);

  const brief = active?.briefDoc?.brief || null;

  return (
    <>
      {brief && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(brief.schemaOrg),
          }}
        />
      )}
      <PreviewShell
        initialSite={active?.site || site}
        initialBriefDoc={active?.briefDoc || null}
        initialVersions={versions.map((v) => ({
          id: v.id,
          version: v.version,
          templateId: v.brief.templateId,
          changeRequest: v.changeRequest || null,
          createdBy: v.createdBy,
          createdAt: v.createdAt,
        }))}
      />
    </>
  );
}
