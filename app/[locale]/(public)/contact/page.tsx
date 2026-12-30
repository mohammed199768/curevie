import type { Metadata } from "next";
import { StructuredData } from "@/components/seo/StructuredData";
import { PublicContactExperience } from "@/components/contact/PublicContactExperience";
import type { AppLocale } from "@/i18n";
import { buildPublicPageMetadata } from "@/lib/seo";
import {
  buildBreadcrumbSchema,
  buildContactPageSchema,
  buildOrganizationSchema,
} from "@/lib/seo-content";
import { buildAbsoluteUrl } from "@/lib/seo";

interface ContactPageProps {
  params: {
    locale: AppLocale;
  };
}

export function generateMetadata({ params }: ContactPageProps): Metadata {
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/contact",
    title:
      params.locale === "ar"
        ? "تواصل مع كيورفي | هاتف وواتساب"
        : "Contact Curevie | Phone and WhatsApp",
    description:
      params.locale === "ar"
        ? "اتصل بكيورفي أو راسلنا على واتساب 0792499199 لطلب رعاية منزلية أو متابعة طلبك. متاحون يومياً من 8 صباحاً حتى 10 مساءً."
        : "Call Curevie or message us on WhatsApp at 0792499199 to request home care or follow up on an order. Daily from 8 AM to 10 PM.",
  });
}

export default function ContactPage({ params }: ContactPageProps) {
  return (
    <>
      <StructuredData
        data={[
          buildOrganizationSchema(params.locale),
          buildContactPageSchema(params.locale),
          buildBreadcrumbSchema([
            {
              name: params.locale === "ar" ? "الرئيسية" : "Home",
              url: buildAbsoluteUrl(`/${params.locale}`),
            },
            {
              name: params.locale === "ar" ? "تواصل مع كيورفي" : "Contact Curevie",
              url: buildAbsoluteUrl(`/${params.locale}/contact`),
            },
          ]),
        ]}
      />
      <PublicContactExperience />
    </>
  );
}
