import type { Metadata } from "next";
import { PrivacyPolicyExperience } from "@/components/legal/PrivacyPolicyExperience";
import type { AppLocale } from "@/i18n";
import { buildPublicPageMetadata } from "@/lib/seo";

interface PrivacyPolicyPageProps {
  params: {
    locale: AppLocale;
  };
}

export function generateMetadata({ params }: PrivacyPolicyPageProps): Metadata {
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/privacy",
    title: params.locale === "ar" ? "سياسة الخصوصية | كيورفي" : "Privacy Policy | Curevie",
    description:
      params.locale === "ar"
        ? "اقرأ سياسة الخصوصية في كيورفي وكيفية التعامل مع بيانات المرضى ومعلومات خدمات الرعاية الطبية المنزلية في الأردن."
        : "Read Curevie's privacy policy, data handling terms, and patient information commitments for home healthcare services in Jordan.",
  });
}

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyExperience />;
}
