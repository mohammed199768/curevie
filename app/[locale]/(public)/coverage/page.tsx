import type { Metadata } from "next";
import { Breadcrumbs, EmergencyNote, FaqSection, LinkGrid, PageIntro, PageShell, SectionTitle } from "@/components/public/PublicBlocks";
import { StructuredData } from "@/components/seo/StructuredData";
import type { AppLocale } from "@/i18n";
import { buildLocalizedPath, buildPublicPageMetadata } from "@/lib/seo";
import { buildOrganizationSchema } from "@/lib/seo-content";
import { getPublicCatalog } from "@/lib/server/public-catalog";

export const revalidate = 3600;

interface CoveragePageProps {
  params: { locale: AppLocale };
}

export function generateMetadata({ params }: CoveragePageProps): Metadata {
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/coverage",
    title: params.locale === "ar" ? "مناطق الخدمة في عمّان والزرقاء | كيورفي" : "Areas we serve in Amman and Zarqa | Curevie",
    description:
      params.locale === "ar"
        ? "قائمة المناطق التي تصل إليها زيارات كيورفي المنزلية في عمّان والزرقاء، وماذا تفعل إذا لم تجد منطقتك."
        : "The areas Curevie home visits reach in Amman and Zarqa, and what to do if yours is not listed.",
  });
}

export default async function CoveragePage({ params }: CoveragePageProps) {
  const { locale } = params;
  const isArabic = locale === "ar";
  const catalog = await getPublicCatalog();
  // The same list the order form offers, so this page can never promise an area that cannot be ordered to.
  const areas = [...new Set((catalog?.areas ?? []).map((area) => (isArabic ? area.name_ar : area.name_en)))].sort((a, b) =>
    a.localeCompare(b, locale),
  );

  return (
    <PageShell>
      <StructuredData data={buildOrganizationSchema(locale)} />
      <Breadcrumbs locale={locale} crumbs={[{ name: isArabic ? "مناطق الخدمة" : "Areas we serve", pathname: "/coverage" }]} />
      <PageIntro
        title={isArabic ? "أين تصل زياراتنا؟" : "Where our visits reach"}
        paragraphs={[
          isArabic
            ? "نخدم البيوت في عمّان والزرقاء حالياً، وباقي المحافظات لاحقاً. هذه هي المناطق نفسها التي تختار منها عند الطلب."
            : "We serve homes in Amman and Zarqa today, and other governorates later. These are the same areas you choose from when you order.",
        ]}
      />
      {areas.length ? (
        <section className="mt-10">
          <SectionTitle>{isArabic ? "المناطق" : "Areas"}</SectionTitle>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 rounded-2xl border border-brand-border bg-white p-6 text-[15px] leading-7 sm:grid-cols-3 md:grid-cols-4">
            {areas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <FaqSection
        title={isArabic ? "أسئلة عن المناطق" : "Questions about areas"}
        items={
          isArabic
            ? [
                { question: "منطقتي ليست في القائمة، ماذا أفعل؟", answer: "راسلنا على واتساب بعنوانك قبل الطلب، ونخبرك إن كنا نستطيع الوصول إليك." },
                { question: "هل يختلف السعر حسب المنطقة؟", answer: "لا. السعر الظاهر على الموقع هو نفسه في كل المناطق المذكورة، ويظهر الإجمالي قبل إرسال الطلب." },
              ]
            : [
                { question: "My area is not listed. What should I do?", answer: "Send us your address on WhatsApp before ordering, and we will tell you if we can reach you." },
                { question: "Does the price change by area?", answer: "No. The price on the site is the same in all the areas listed, and the total is shown before you send the order." },
              ]
        }
      />
      <LinkGrid
        title={isArabic ? "الخطوة التالية" : "Next step"}
        links={[
          { href: buildLocalizedPath(locale, "/services"), label: isArabic ? "كل الخدمات والأسعار" : "All services and prices" },
          { href: buildLocalizedPath(locale, "/how-it-works"), label: isArabic ? "كيف نعمل" : "How it works" },
          { href: buildLocalizedPath(locale, "/contact"), label: isArabic ? "تواصل معنا" : "Contact us" },
        ]}
      />
      <EmergencyNote locale={locale} className="mt-10" />
    </PageShell>
  );
}
