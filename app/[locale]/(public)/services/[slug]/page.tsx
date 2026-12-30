import type { Metadata } from "next";
import { HydrationBoundary } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/seo/StructuredData";
import { PublicServiceCategoryExplorer } from "@/components/services/PublicServiceCategoryExplorer";
import { ServiceGuide } from "@/components/services/ServiceGuide";
import type { AppLocale } from "@/i18n";
import { toLabPackageEntries } from "@/lib/lab-packages";
import {
  buildCategoryCatalog,
  getPublicServiceCategory,
  isOrderableCatalogEntry,
  PUBLIC_SERVICE_CATEGORIES,
  type PublicCatalogEntry,
  type PublicServiceCategorySlug,
} from "@/lib/public-service-categories";
import { buildAbsoluteUrl, buildPublicPageMetadata, getServicePageSeo } from "@/lib/seo";
import {
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildServiceSchema,
  getServiceCategorySeoContent,
} from "@/lib/seo-content";
import { dehydrateServicePage, getPublicCatalog, type PublicCatalog } from "@/lib/server/public-catalog";

export const revalidate = 3600;
export const dynamicParams = false;

interface PublicServiceCategoryPageProps {
  params: {
    locale: AppLocale;
    slug: string;
  };
}

export function generateStaticParams() {
  return PUBLIC_SERVICE_CATEGORIES.map((category) => ({ slug: category.slug }));
}

/** The items printed on the page. For lab tests these are the packages: single tests have their own price list. */
function getPageEntries(catalog: PublicCatalog, slug: PublicServiceCategorySlug, locale: AppLocale): PublicCatalogEntry[] {
  const category = getPublicServiceCategory(slug);
  if (category?.serviceKind === "LAB") {
    return toLabPackageEntries(
      catalog.packages.filter((item) => item.category_id === category.packagesCategoryId),
      locale,
    );
  }
  return buildCategoryCatalog(slug, locale, catalog.services, catalog.packages).entries;
}

export async function generateMetadata({ params }: PublicServiceCategoryPageProps): Promise<Metadata> {
  const category = getPublicServiceCategory(params.slug);
  if (!category) return {};

  const catalog = await getPublicCatalog();
  const entries = catalog ? getPageEntries(catalog, category.slug, params.locale) : [];
  const comingSoon = entries.length > 0 && !entries.some(isOrderableCatalogEntry);
  const seo = getServicePageSeo(category.slug, params.locale, comingSoon);

  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: `/services/${category.slug}`,
    title: seo.title,
    description: seo.description,
  });
}

export default async function PublicServiceCategoryPage({ params }: PublicServiceCategoryPageProps) {
  const category = getPublicServiceCategory(params.slug);
  if (!category) notFound();

  const { locale } = params;
  const catalog = await getPublicCatalog();
  const entries = catalog ? getPageEntries(catalog, category.slug, locale) : [];

  return (
    <>
      <StructuredData
        data={[
          buildOrganizationSchema(locale),
          buildServiceSchema(category.slug, locale, entries),
          buildBreadcrumbSchema([
            { name: locale === "ar" ? "الرئيسية" : "Home", url: buildAbsoluteUrl(`/${locale}`) },
            { name: locale === "ar" ? "الخدمات" : "Services", url: buildAbsoluteUrl(`/${locale}/services`) },
            {
              name: getServiceCategorySeoContent(category.slug, locale).shortName,
              url: buildAbsoluteUrl(`/${locale}/services/${category.slug}`),
            },
          ]),
        ]}
      />
      <HydrationBoundary state={dehydrateServicePage(catalog, category.slug, locale)}>
        <PublicServiceCategoryExplorer slug={category.slug} labHomeVisitFee={catalog?.labHomeVisitFee} />
      </HydrationBoundary>
      <ServiceGuide slug={category.slug} locale={locale} catalog={catalog} />
    </>
  );
}
