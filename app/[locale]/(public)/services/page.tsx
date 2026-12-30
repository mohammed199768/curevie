import type { Metadata } from "next";
import { StructuredData } from "@/components/seo/StructuredData";
import { PublicServicesHub } from "@/components/services/PublicServicesHub";
import type { AppLocale } from "@/i18n";
import { buildPublicPageMetadata, getServicesPageSeo } from "@/lib/seo";
import { buildOrganizationSchema, buildServicesHubSchema, buildServicesItemListSchema } from "@/lib/seo-content";
import { getPublicCatalog } from "@/lib/server/public-catalog";

export const revalidate = 3600;

interface PublicServicesIndexPageProps {
  params: { locale: AppLocale };
}

export function generateMetadata({ params }: PublicServicesIndexPageProps): Metadata {
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/services",
    ...getServicesPageSeo(params.locale),
  });
}

export default async function PublicServicesIndexPage({ params }: PublicServicesIndexPageProps) {
  const catalog = await getPublicCatalog();

  return (
    <>
      <StructuredData
        data={[
          buildOrganizationSchema(params.locale),
          buildServicesHubSchema(params.locale),
          buildServicesItemListSchema(params.locale),
        ]}
      />
      <PublicServicesHub locale={params.locale} catalog={catalog} />
    </>
  );
}
