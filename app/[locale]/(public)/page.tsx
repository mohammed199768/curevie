import type { Metadata } from "next";
import { HydrationBoundary } from "@tanstack/react-query";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/seo/StructuredData";
import { PublicHomeExperience } from "@/components/home/PublicHomeExperience";
import { locales, type AppLocale } from "@/i18n";
import { buildPublicPageMetadata, getDefaultSiteSeo } from "@/lib/seo";
import { buildOrganizationSchema, buildWebSiteSchema } from "@/lib/seo-content";
import { dehydrateHomePage, getPublicCatalog } from "@/lib/server/public-catalog";

export const revalidate = 3600;

interface HomePageProps {
  params: {
    locale: AppLocale;
  };
}

export function generateMetadata({ params }: HomePageProps): Metadata {
  // Unknown files such as /name.txt reach this page as a "language"; they are answered with a 404.
  if (!hasLocale(locales, params.locale)) return {};
  const seo = getDefaultSiteSeo(params.locale);

  return buildPublicPageMetadata({
    locale: params.locale,
    title: seo.title,
    description: seo.description,
  });
}

export default async function HomePage({ params }: HomePageProps) {
  if (!hasLocale(locales, params.locale)) notFound();

  return (
    <>
      <StructuredData data={[buildOrganizationSchema(params.locale), buildWebSiteSchema(params.locale)]} />
      <HydrationBoundary state={dehydrateHomePage(await getPublicCatalog())}>
        <PublicHomeExperience />
      </HydrationBoundary>
    </>
  );
}
