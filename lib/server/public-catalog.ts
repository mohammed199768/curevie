import "server-only";

import { dehydrate, QueryClient, type DehydratedState } from "@tanstack/react-query";
import { cache } from "react";
import type { PublicCatalogCounts } from "@/lib/api/services";
import { DEFAULT_LAB_HOME_VISIT_FEE, getLabHomeVisitFee, type PublicSettings } from "@/lib/api/settings";
import type { Area, PackageItem, ServiceCategory, ServiceItem } from "@/lib/api/types";
import { API_BASE_URL } from "@/lib/env";
import { LAB_TESTS_PAGE_SIZE, mapLabGroup, mapLabTest, type LabTestsPage } from "@/lib/lab-catalog";
import { toLabPackageEntries } from "@/lib/lab-packages";
import { BOOKINGS_ENABLED } from "@/lib/launch";
import {
  buildCategoryCatalog,
  getPublicServiceCategory,
  summarizeCategoryCounts,
  type PublicServiceCategorySlug,
} from "@/lib/public-service-categories";

/**
 * The public catalog for the server render, so services and prices are in the page HTML and not only in the
 * browser. Only public, unauthenticated endpoints are read here: the result is cached and shared by all visitors.
 */
export interface PublicCatalog {
  services: ServiceItem[];
  packages: PackageItem[];
  /** Admin categories, lab groups included. */
  categories: ServiceCategory[];
  areas: Area[];
  counts: PublicCatalogCounts | null;
  labHomeVisitFee: number;
  fetchedAt: number;
}

/** Pages are rebuilt from the live catalog at most once an hour; the browser refreshes prices on its own. */
const REVALIDATE_SECONDS = 3600;
const PAGE_LIMIT = 100;
const MAX_PAGES = 20;

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS, tags: ["public-catalog"] },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`GET ${path} answered ${response.status}`);
  return (await response.json()) as T;
}

type ListPayload<T> = { data: T[]; pagination?: { total?: number | string } };

async function getAllPages<T>(path: string): Promise<T[]> {
  const pageUrl = (page: number) => `${path}${path.includes("?") ? "&" : "?"}page=${page}&limit=${PAGE_LIMIT}`;
  const first = await getJson<ListPayload<T>>(pageUrl(1));
  const pages = Math.min(MAX_PAGES, Math.ceil(Number(first.pagination?.total || first.data.length) / PAGE_LIMIT));
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) => getJson<ListPayload<T>>(pageUrl(index + 2))),
  );
  return [first, ...rest].flatMap((page) => page.data);
}

/** Small extras: a page without them is still correct, so they never fail the render. */
async function optional<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch {
    return null;
  }
}

async function loadCatalog(): Promise<PublicCatalog> {
  const [services, packages, categories, areas, counts, settings] = await Promise.all([
    getAllPages<ServiceItem>("/services"),
    getAllPages<PackageItem>("/packages"),
    getAllPages<ServiceCategory>("/services/categories"),
    getJson<{ data: Area[] }>("/areas"),
    optional(getJson<{ data: PublicCatalogCounts }>("/services/counts")),
    optional(getJson<{ data: PublicSettings }>("/settings/public")),
  ]);

  // The order can change between two pages, which would list an item twice.
  const unique = <T extends { id: string }>(items: T[]) => [...new Map(items.map((item) => [item.id, item])).values()];

  return {
    services: unique(services),
    packages: unique(packages),
    categories: unique(categories),
    areas: areas.data || [],
    counts: counts?.data ?? null,
    labHomeVisitFee: settings ? getLabHomeVisitFee(settings.data) : DEFAULT_LAB_HOME_VISIT_FEE,
    fetchedAt: Date.now(),
  };
}

/**
 * null only while building or in development with the server unreachable: the page is then built without the
 * catalog and the browser loads it, as before. On the live site a failure is thrown instead, and Next.js keeps
 * serving the last good copy of the page.
 */
export const getPublicCatalog = cache(async (): Promise<PublicCatalog | null> => {
  if (!BOOKINGS_ENABLED) return null;
  try {
    return await loadCatalog();
  } catch (error) {
    const isLiveSite = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
    if (isLiveSite) throw error;
    console.warn("[public-catalog] not reachable, rendering without it:", error instanceof Error ? error.message : error);
    return null;
  }
});

/** Fills the browser's query cache for a service page, under the same keys the page components read. */
export function dehydrateServicePage(
  catalog: PublicCatalog | null,
  slug: PublicServiceCategorySlug,
  locale: string,
): DehydratedState | undefined {
  const category = getPublicServiceCategory(slug);
  if (!catalog || !category) return undefined;

  const client = new QueryClient();
  const updatedAt = catalog.fetchedAt;

  if (category.serviceKind !== "LAB") {
    client.setQueryData(
      ["public-category-explorer", slug, locale],
      buildCategoryCatalog(slug, locale, catalog.services, catalog.packages),
      { updatedAt },
    );
    return dehydrate(client);
  }

  if (category.packagesCategoryId) {
    const packages = catalog.packages.filter((item) => item.category_id === category.packagesCategoryId);
    client.setQueryData(["lab-packages", category.packagesCategoryId, locale], toLabPackageEntries(packages, locale), {
      updatedAt,
    });
  }
  client.setQueryData(
    ["lab-groups", false, locale],
    catalog.categories
      .filter((item) => item.service_kind === "LAB" && !item.is_specialized && item.slug)
      .map((item) => mapLabGroup(item, locale))
      .filter((group) => group.activeCount > 0),
    { updatedAt },
  );
  // Lists keep the order the server sent them in, which is the order the browser query gets too.
  const popular = catalog.services.filter((item) => item.service_kind === "LAB" && item.is_popular);
  const firstPage: LabTestsPage = {
    entries: popular.slice(0, LAB_TESTS_PAGE_SIZE).map((item) => mapLabTest(item, locale)),
    page: 1,
    total: popular.length,
    hasNext: popular.length > LAB_TESTS_PAGE_SIZE,
  };
  client.setQueryData(["lab-tests", "popular", locale], { pages: [firstPage], pageParams: [1] }, { updatedAt });
  return dehydrate(client);
}

/** Fills the browser's query cache for the home page: how many services each card has. */
export function dehydrateHomePage(catalog: PublicCatalog | null): DehydratedState | undefined {
  if (!catalog?.counts) return undefined;
  const client = new QueryClient();
  client.setQueryData(["public-home", "service-summary"], summarizeCategoryCounts(catalog.counts), {
    updatedAt: catalog.fetchedAt,
  });
  return dehydrate(client);
}
