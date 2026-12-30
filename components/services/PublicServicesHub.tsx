import Link from "next/link";
import { VisitActions } from "@/components/public/VisitActions";
import { Breadcrumbs, EmergencyNote, FaqSection, LinkGrid, PageIntro, PageShell } from "@/components/public/PublicBlocks";
import { formatCurrency } from "@/lib/formatting";
import {
  buildCategoryCatalog,
  isOrderableCatalogEntry,
  PUBLIC_SERVICE_CATEGORIES,
} from "@/lib/public-service-categories";
import { buildLocalizedPath, type SeoLocale } from "@/lib/seo";
import { getServiceCategorySeoContent, getServicesHubSeoContent } from "@/lib/seo-content";
import type { PublicCatalog } from "@/lib/server/public-catalog";
import { listLiveTopics } from "@/lib/server/topic-entries";

/** /services: every category with how many services it has, its lowest price and its detailed pages. */
export function PublicServicesHub({ locale, catalog }: { locale: SeoLocale; catalog: PublicCatalog | null }) {
  const content = getServicesHubSeoContent(locale);
  const isArabic = locale === "ar";

  return (
    <PageShell>
      <Breadcrumbs locale={locale} crumbs={[{ name: isArabic ? "الخدمات" : "Services", pathname: "/services" }]} />
      <PageIntro title={content.title} paragraphs={[content.intro, content.summary]} />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {PUBLIC_SERVICE_CATEGORIES.map((category) => {
          const copy = getServiceCategorySeoContent(category.slug, locale);
          const entries = catalog
            ? buildCategoryCatalog(category.slug, locale, catalog.services, catalog.packages).entries
            : [];
          const orderable = entries.filter(isOrderableCatalogEntry);
          const prices = orderable.map((entry) => entry.price).filter((price): price is number => price !== null);
          const comingSoon = entries.length > 0 && orderable.length === 0;
          const href = buildLocalizedPath(locale, `/services/${category.slug}`);
          const topics = comingSoon ? [] : listLiveTopics(catalog, category.slug);

          return (
            <section key={category.slug} className="flex min-w-0 flex-col rounded-2xl border border-brand-border bg-white p-6">
              <h2 className="text-xl font-bold leading-8">
                <Link prefetch={false} href={href} className="text-brand-primary underline-offset-4 hover:underline">
                  {copy.shortName}
                </Link>
              </h2>
              <p className="mt-2 text-[15px] leading-7 text-brand-secondary">{copy.paragraphs[0]}</p>
              {comingSoon ? (
                <p className="mt-4 w-fit rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-800">
                  {isArabic ? "قريباً" : "Coming soon"}
                </p>
              ) : prices.length ? (
                <p className="mt-4 text-[15px] font-semibold text-brand-ink">
                  {isArabic
                    ? `الأسعار تبدأ من ${formatCurrency(Math.min(...prices), locale)}`
                    : `Prices start at ${formatCurrency(Math.min(...prices), locale)}`}
                </p>
              ) : null}
              {topics.length ? (
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1">
                  {topics.map((topic) => (
                    <li key={topic.slug}>
                      <Link
                        prefetch={false}
                        href={buildLocalizedPath(locale, `/services/${category.slug}/${topic.slug}`)}
                        className="inline-flex min-h-8 items-center text-[15px] text-brand-primary underline underline-offset-4"
                      >
                        {topic.copy[locale].title}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              <VisitActions category={category.slug} compact comingSoon={comingSoon} />
            </section>
          );
        })}
      </div>

      <FaqSection title={content.faqTitle} items={content.faqItems} />
      <LinkGrid
        title={isArabic ? "معلومات تهمك" : "Useful pages"}
        links={[
          {
            href: buildLocalizedPath(locale, "/services/lab-diagnostics/price-list"),
            label: isArabic ? "أسعار كل التحاليل" : "All lab test prices",
          },
          { href: buildLocalizedPath(locale, "/how-it-works"), label: isArabic ? "كيف نعمل" : "How it works" },
          { href: buildLocalizedPath(locale, "/coverage"), label: isArabic ? "مناطق الخدمة" : "Areas we serve" },
          { href: buildLocalizedPath(locale, "/contact"), label: isArabic ? "تواصل معنا" : "Contact us" },
        ]}
      />
      <EmergencyNote locale={locale} className="mt-10" />
    </PageShell>
  );
}
