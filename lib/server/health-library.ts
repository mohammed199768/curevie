import "server-only";

import { cache } from "react";
import type { PublicServiceCategorySlug } from "@/lib/public-service-categories";
import { API_BASE_URL } from "@/lib/env";

/**
 * Reviewed health articles from GET /health-articles. The server only ever returns articles a named clinician
 * approved and the owner published; drafts and withdrawn articles never reach this site.
 */
export interface HealthArticleSummary {
  slug: string;
  title_ar: string;
  title_en: string;
  summary_ar: string;
  summary_en: string;
  updated_at: string;
  published_at: string;
  service_slug: PublicServiceCategorySlug | null;
}

export interface HealthArticle extends HealthArticleSummary {
  body_ar: string;
  body_en: string;
  sources: Array<{ title: string; url: string }>;
  author_name: string;
  reviewer_name: string;
  reviewer_title: string;
  reviewed_at: string;
}

// The article editor still calls the care programs category "packages".
type Published<T extends HealthArticleSummary> = Omit<T, "service_slug"> & {
  service_slug: PublicServiceCategorySlug | "packages" | null;
};

function articleCategory(slug: Published<HealthArticleSummary>["service_slug"]) {
  return slug === "packages" ? "care-programs" : slug;
}

async function get<T>(path: string): Promise<T | null> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    next: { revalidate: 3600, tags: ["health-library"] },
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GET ${path} answered ${response.status}`);
  return ((await response.json()) as { data: T }).data;
}

/** Empty when the server does not have the library yet, or while building without the server. */
export const fetchPublishedArticles = cache(async (): Promise<HealthArticleSummary[]> => {
  try {
    const articles = await get<Published<HealthArticleSummary>[]>("/health-articles");
    return (articles ?? []).map((article) => ({ ...article, service_slug: articleCategory(article.service_slug) }));
  } catch (error) {
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
    return [];
  }
});

export const fetchArticle = cache(async (slug: string): Promise<HealthArticle | null> => {
  if (!/^[a-z0-9-]{3,100}$/.test(slug)) return null;
  const article = await get<Published<HealthArticle>>(`/health-articles/${slug}`);
  return article ? { ...article, service_slug: articleCategory(article.service_slug) } : null;
});
