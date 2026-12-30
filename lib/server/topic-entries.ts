import "server-only";

import type { PackageItem, ServiceItem } from "@/lib/api/types";
import {
  isOrderableCatalogEntry,
  mapPackageEntry,
  mapServiceEntry,
  type PublicCatalogEntry,
  type PublicServiceCategorySlug,
} from "@/lib/public-service-categories";
import type { PublicCatalog } from "@/lib/server/public-catalog";
import { getCategoryTopics, type ServiceTopic } from "@/lib/service-topics";

type TopicItem = { kind: "service"; item: ServiceItem } | { kind: "package"; item: PackageItem };

function findItems(catalog: PublicCatalog, topic: ServiceTopic): TopicItem[] {
  return topic.itemIds.flatMap((id): TopicItem[] => {
    const service = catalog.services.find((item) => item.id === id);
    if (service) return [{ kind: "service", item: service }];
    const pack = catalog.packages.find((item) => item.id === id);
    return pack ? [{ kind: "package", item: pack }] : [];
  });
}

/** The live, orderable items of a topic. Empty means the topic has no page right now. */
export function getTopicEntries(catalog: PublicCatalog, topic: ServiceTopic, locale: string): PublicCatalogEntry[] {
  return findItems(catalog, topic)
    .map((found) => (found.kind === "service" ? mapServiceEntry(found.item, locale) : mapPackageEntry(found.item, locale)))
    .filter(isOrderableCatalogEntry);
}

/** Topics of a category that have something to order. All of them when the catalog could not be read. */
export function listLiveTopics(catalog: PublicCatalog | null, category: PublicServiceCategorySlug): ServiceTopic[] {
  const topics = getCategoryTopics(category);
  return catalog ? topics.filter((topic) => getTopicEntries(catalog, topic, "en").length > 0) : topics;
}

/** The latest real change among a topic's items, for the sitemap. */
export function getTopicUpdatedAt(catalog: PublicCatalog, topic: ServiceTopic): Date | undefined {
  return latestDate(findItems(catalog, topic).map((found) => found.item.updated_at));
}

export function latestDate(values: Array<string | null | undefined>): Date | undefined {
  const times = values.map((value) => (value ? Date.parse(value) : NaN)).filter((time) => !Number.isNaN(time));
  return times.length ? new Date(Math.max(...times)) : undefined;
}
