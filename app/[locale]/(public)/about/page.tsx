import type { Metadata } from "next";
import { StructuredData } from "@/components/seo/StructuredData";
import { PublicAboutExperience } from "@/components/about/PublicAboutExperience";
import type { AppLocale } from "@/i18n";
import { buildPublicPageMetadata } from "@/lib/seo";
import {
  buildAboutPageSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  getHomeSeoContent,
} from "@/lib/seo-content";
import { buildAbsoluteUrl } from "@/lib/seo";

interface AboutPageProps {
  params: {
    locale: AppLocale;
  };
}

export function generateMetadata({ params }: AboutPageProps): Metadata {
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/about",
    title:
      params.locale === "ar"
        ? "عن كيورفي | من نحن وكيف نعمل"
        : "About Curevie | Who we are and how we work",
    description:
      params.locale === "ar"
        ? "كيورفي منصة أردنية تنسّق الرعاية الصحية في البيت: طبيب وتمريض وتحاليل وأشعة في عمّان والزرقاء. تعرّف علينا وكيف نعمل."
        : "Curevie is a Jordanian platform that coordinates healthcare at home: doctors, nursing, lab tests and imaging in Amman and Zarqa.",
  });
}

export default function AboutPage({ params }: AboutPageProps) {
  const homeSeoContent = getHomeSeoContent(params.locale);

  return (
    <>
      <StructuredData
        data={[
          buildOrganizationSchema(params.locale),
          buildAboutPageSchema(params.locale),
          buildFaqSchema(homeSeoContent.faqItems),
          buildBreadcrumbSchema([
            {
              name: params.locale === "ar" ? "الرئيسية" : "Home",
              url: buildAbsoluteUrl(`/${params.locale}`),
            },
            {
              name: params.locale === "ar" ? "عن كيورفي" : "About Curevie",
              url: buildAbsoluteUrl(`/${params.locale}/about`),
            },
          ]),
        ]}
      />
      <PublicAboutExperience seoContent={homeSeoContent} />
    </>
  );
}
