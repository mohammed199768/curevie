import { packagesApi } from "@/lib/api/packages";
import type { ApiListResponse, PackageItem } from "@/lib/api/types";
import { mapPackageEntry, type PublicCatalogEntry } from "@/lib/public-service-categories";
import { normalizeListResponse } from "@/lib/utils";

/**
 * Lab packages: bundles made only of lab tests. Their price already includes the home sample-collection
 * visit, so an order with one gets no separate visit fee (the server applies the same rule).
 */
export type LabPackageEntry = Extract<PublicCatalogEntry, { type: "package" }> & {
  /** Needs this package answers (see LAB_PACKAGE_NEEDS), worked out from its Arabic and English names. */
  needs: LabPackageNeed[];
};

export type LabPackageNeed = "diabetes" | "heart" | "women" | "men" | "bones" | "beauty" | "kidneyLiver";

/** Quick filters on the lab page. A package can answer several needs; "all" always lists every package. */
const LAB_PACKAGE_NEEDS: { need: LabPackageNeed; pattern: RegExp }[] = [
  { need: "diabetes", pattern: /سكري|diabet/i },
  { need: "heart", pattern: /قلب|ضغط|دهون|heart|lipid/i },
  { need: "women", pattern: /حمل|مبايض|دورة|pregnan|pcos|menstrual/i },
  { need: "men", pattern: /رجال|\bmen'?s\b/i },
  { need: "bones", pattern: /عظام|روماتيزم|bone|osteo|rheumat/i },
  { need: "beauty", pattern: /جمال|شعر|فيتامين|beauty|hair|vitamin/i },
  { need: "kidneyLiver", pattern: /كلى|كبد|kidney|liver/i },
];

export const LAB_PACKAGE_NEED_ORDER = LAB_PACKAGE_NEEDS.map((item) => item.need);

/** A package of lab tests only (the server calls such a package lab work). */
export function isLabPackageItem(item: PackageItem) {
  const services = item.services || [];
  return services.length > 0 && services.every((service) => service.service_kind === "LAB");
}

function needsOf(item: PackageItem): LabPackageNeed[] {
  const names = [item.name, item.name_ar, item.name_en].filter(Boolean).join(" ");
  return LAB_PACKAGE_NEEDS.filter(({ pattern }) => pattern.test(names)).map(({ need }) => need);
}

/** Lab packages as page entries, largest first (the full check-ups lead, the quick panels follow). */
export function toLabPackageEntries(items: PackageItem[], locale: string): LabPackageEntry[] {
  return items
    .filter(isLabPackageItem)
    .map((item) => ({ ...(mapPackageEntry(item, locale) as LabPackageEntry), needs: needsOf(item) }))
    .sort((left, right) => right.servicesCount - left.servicesCount || (left.price ?? 0) - (right.price ?? 0));
}

/** Active lab packages of one admin category. */
export async function fetchLabPackages(locale: string, categoryId: string): Promise<LabPackageEntry[]> {
  const response = await packagesApi.listPublic({ page: 1, limit: 100, category_id: categoryId });
  return toLabPackageEntries(normalizeListResponse<PackageItem>(response.data as ApiListResponse<PackageItem>).data, locale);
}

/**
 * Whether the lab home-visit fee applies to a selection: there is a lab test and no lab package
 * (a lab package's price already holds the visit).
 */
export function labVisitFeeApplies(entries: PublicCatalogEntry[]) {
  const hasLabTest = entries.some((entry) => entry.type === "service" && entry.serviceKind === "LAB");
  const hasLabPackage = entries.some((entry) => entry.type === "package" && entry.isLab);
  return hasLabTest && !hasLabPackage;
}
