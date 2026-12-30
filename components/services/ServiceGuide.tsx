import { EmergencyNote, FaqSection, LinkGrid, SectionTitle } from "@/components/public/PublicBlocks";
import type { PublicCatalog } from "@/lib/server/public-catalog";
import type { PublicServiceCategorySlug } from "@/lib/public-service-categories";
import { buildLocalizedPath, type SeoLocale } from "@/lib/seo";
import { getServiceCategorySeoContent } from "@/lib/seo-content";
import { listLiveTopics } from "@/lib/server/topic-entries";

/** Below the order area of a category page: what the service is, its detailed pages, questions, related services. */
export function ServiceGuide({
  slug,
  locale,
  catalog,
}: {
  slug: PublicServiceCategorySlug;
  locale: SeoLocale;
  catalog: PublicCatalog | null;
}) {
  const content = getServiceCategorySeoContent(slug, locale);
  const isArabic = locale === "ar";
  const topics = listLiveTopics(catalog, slug).map((topic) => ({
    href: buildLocalizedPath(locale, `/services/${slug}/${topic.slug}`),
    label: topic.copy[locale].title,
  }));
  if (slug === "lab-diagnostics" && catalog) {
    topics.unshift({
      href: buildLocalizedPath(locale, "/services/lab-diagnostics/price-list"),
      label: isArabic ? "قائمة أسعار كل الفحوصات" : "Prices of all tests",
    });
  }

  return (
    <div className="bg-brand-surface text-brand-ink">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-4 md:px-8">
        <section className="max-w-3xl">
          <SectionTitle>{content.introTitle}</SectionTitle>
          {content.paragraphs.map((paragraph) => (
            <p key={paragraph} className="type-body-lead mt-4 text-brand-secondary">
              {paragraph}
            </p>
          ))}
        </section>
        <LinkGrid title={isArabic ? "تفاصيل وأسعار" : "Details and prices"} links={topics} />
        <FaqSection title={content.faqTitle} items={content.faqItems} />
        <LinkGrid
          title={isArabic ? "خدمات أخرى" : "Other services"}
          links={[
            ...content.relatedSlugs.map((related) => ({
              href: buildLocalizedPath(locale, `/services/${related}`),
              label: getServiceCategorySeoContent(related, locale).shortName,
            })),
            { href: buildLocalizedPath(locale, "/how-it-works"), label: isArabic ? "كيف نعمل" : "How it works" },
            { href: buildLocalizedPath(locale, "/coverage"), label: isArabic ? "مناطق الخدمة" : "Areas we serve" },
          ]}
        />
        <EmergencyNote locale={locale} className="mt-10" />
      </div>
    </div>
  );
}
