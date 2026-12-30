import type { MetadataRoute } from "next";
import { locales } from "@/i18n";
import { fetchPublishedArticles } from "@/lib/server/health-library";
import { getPublicServiceCategory, PUBLIC_SERVICE_CATEGORIES } from "@/lib/public-service-categories";
import { buildAbsoluteUrl, buildLocaleAlternates } from "@/lib/seo";
import { getPublicCatalog, type PublicCatalog } from "@/lib/server/public-catalog";
import { getTopicUpdatedAt, latestDate, listLiveTopics } from "@/lib/server/topic-entries";

export const revalidate = 3600;

const STATIC_PATHS = ["", "/services", "/how-it-works", "/coverage", "/about", "/contact", "/privacy", "/cookies"];

/**
 * `lastModified` is given only where it is true: the newest change among the catalog items (or the article) a
 * page prints. Search engines stop trusting the field on a site that stamps every page with the build date.
 */
function getCategoryUpdatedAt(catalog: PublicCatalog, slug: string) {
  const category = getPublicServiceCategory(slug);
  if (!category) return undefined;
  const items = [...catalog.services, ...catalog.packages].filter((item) =>
    category.serviceKind === "LAB"
      ? item.category_id === category.packagesCategoryId
      : Boolean(category.categoryId) && item.category_id === category.categoryId,
  );
  return latestDate(items.map((item) => item.updated_at));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [catalog, articles] = await Promise.all([getPublicCatalog(), fetchPublishedArticles()]);

  const pages: Array<{ pathname: string; lastModified?: Date }> = [
    ...STATIC_PATHS.map((pathname) => ({ pathname })),
    ...PUBLIC_SERVICE_CATEGORIES.map(({ slug }) => ({
      pathname: `/services/${slug}`,
      lastModified: catalog ? getCategoryUpdatedAt(catalog, slug) : undefined,
    })),
    {
      pathname: "/services/lab-diagnostics/price-list",
      lastModified: catalog
        ? latestDate(catalog.services.filter((item) => item.service_kind === "LAB").map((item) => item.updated_at))
        : undefined,
    },
    ...PUBLIC_SERVICE_CATEGORIES.flatMap(({ slug }) =>
      listLiveTopics(catalog, slug).map((topic) => ({
        pathname: `/services/${slug}/${topic.slug}`,
        lastModified: catalog ? getTopicUpdatedAt(catalog, topic) : undefined,
      })),
    ),
    // The library enters the sitemap with its first reviewed article; an empty page is not worth a visit.
    ...(articles.length ? [{ pathname: "/health-library" }] : []),
    ...articles.map((article) => ({
      pathname: `/health-library/${article.slug}`,
      lastModified: latestDate([article.updated_at]),
    })),
  ];

  // "/" is not listed: it redirects to a locale, and redirecting URLs in a sitemap show up
  // in Search Console as "Page with redirect".
  return pages.flatMap(({ pathname, lastModified }) =>
    locales.map((locale) => ({
      url: buildAbsoluteUrl(`/${locale}${pathname}`),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: buildLocaleAlternates(pathname) },
    })),
  );
}
