import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Breadcrumbs,
  EmergencyNote,
  FaqSection,
  LinkGrid,
  PageIntro,
  PageShell,
  SectionTitle,
} from "@/components/public/PublicBlocks";
import { PriceCards } from "@/components/public/PriceCards";
import { VisitActions } from "@/components/public/VisitActions";
import { StructuredData } from "@/components/seo/StructuredData";
import type { AppLocale } from "@/i18n";
import { formatCurrency } from "@/lib/formatting";
import { labVisitFeeApplies } from "@/lib/lab-packages";
import { buildLocalizedPath, buildPublicPageMetadata } from "@/lib/seo";
import { buildOrganizationSchema, buildServicePageSchema, getServiceCategorySeoContent } from "@/lib/seo-content";
import { getPublicCatalog } from "@/lib/server/public-catalog";
import { getTopicEntries, listLiveTopics } from "@/lib/server/topic-entries";
import { getRelatedTopics, getServiceTopic, SERVICE_TOPICS } from "@/lib/service-topics";

export const revalidate = 3600;
export const dynamicParams = false;

interface ServiceTopicPageProps {
  params: { locale: AppLocale; slug: string; topic: string };
}

export function generateStaticParams() {
  return SERVICE_TOPICS.map((topic) => ({ slug: topic.category, topic: topic.slug }));
}

export function generateMetadata({ params }: ServiceTopicPageProps): Metadata {
  const topic = getServiceTopic(params.slug, params.topic);
  if (!topic) return {};
  const copy = topic.copy[params.locale];

  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: `/services/${topic.category}/${topic.slug}`,
    title: copy.metaTitle,
    description: copy.metaDescription,
  });
}

export default async function ServiceTopicPage({ params }: ServiceTopicPageProps) {
  const { locale } = params;
  const isArabic = locale === "ar";
  const topic = getServiceTopic(params.slug, params.topic);
  if (!topic) notFound();

  const catalog = await getPublicCatalog();
  const entries = catalog ? getTopicEntries(catalog, topic, locale) : [];
  // Nothing of this topic is sold any more, so there is nothing true to say here.
  if (catalog && !entries.length) notFound();

  const copy = topic.copy[locale];
  const pathname = `/services/${topic.category}/${topic.slug}`;
  const categoryHref = buildLocalizedPath(locale, `/services/${topic.category}`);
  const isLab = topic.category === "lab-diagnostics";
  const singleTests = entries.filter((entry) => labVisitFeeApplies([entry]));
  const fee = catalog?.labHomeVisitFee ?? 0;
  const firstTest = singleTests.find((entry) => entry.price !== null);
  const live = new Set(
    [...new Set(getRelatedTopics(topic).map((item) => item.category))].flatMap((category) =>
      listLiveTopics(catalog, category).map((item) => item.slug),
    ),
  );

  return (
    <PageShell>
      <StructuredData
        data={[
          buildOrganizationSchema(locale),
          buildServicePageSchema({
            locale,
            pathname,
            name: copy.title,
            description: copy.metaDescription,
            entries,
          }),
        ]}
      />
      <Breadcrumbs
        locale={locale}
        crumbs={[
          { name: isArabic ? "الخدمات" : "Services", pathname: "/services" },
          {
            name: getServiceCategorySeoContent(topic.category, locale).shortName,
            pathname: `/services/${topic.category}`,
          },
          { name: copy.title, pathname },
        ]}
      />
      <PageIntro title={copy.title} paragraphs={copy.intro} />
      <VisitActions category={topic.category} label={copy.bookingLabel} />

      {entries.length ? (
        <section className="mt-10">
          <SectionTitle>{isArabic ? "الأسعار" : "Prices"}</SectionTitle>
          <PriceCards entries={entries} orderHref={categoryHref} locale={locale} />
          {firstTest && fee > 0 ? (
            <p className="mt-4 text-[15px] leading-7 text-brand-secondary">
              {isArabic
                ? `الفحوصات المفردة يضاف إليها ${formatCurrency(fee, locale)} لسحب العينة من البيت، مرة واحدة على الطلب كله. مثال: «${firstTest.name}» وحده يكلف ${formatCurrency(Number(firstTest.price) + fee, locale)}. الباقات سعرها يشمل الزيارة.`
                : `Single tests add ${formatCurrency(fee, locale)} for collection at home, once for the whole order. Example: "${firstTest.name}" alone costs ${formatCurrency(Number(firstTest.price) + fee, locale)}. Package prices include the visit.`}
            </p>
          ) : null}
        </section>
      ) : (
        <LinkGrid
          title={isArabic ? "الأسعار والحجز" : "Prices and booking"}
          links={[{ href: categoryHref, label: getServiceCategorySeoContent(topic.category, locale).shortName }]}
        />
      )}

      {isLab ? (
        <section className="mt-12 max-w-3xl">
          <SectionTitle>{isArabic ? "قبل سحب العينة" : "Before the sample"}</SectionTitle>
          <p className="mt-4 text-[15px] leading-7 text-brand-secondary">
            {entries.some((entry) => entry.type === "service" && entry.requiresFasting)
              ? isArabic
                ? "الفحوصات التي عليها علامة الصيام تحتاج إلى صيام قبل السحب. اسأل طبيبك عن مدة الصيام وعن أدويتك، واختر موعداً صباحياً إن أمكن."
                : "Tests with the fasting label need fasting before collection. Ask your doctor how long to fast and about your medicines, and choose a morning visit if you can."
              : isArabic
                ? "الفحوصات المفردة في هذه الصفحة ليست عليها علامة صيام. إذا أضفت فحوصات أخرى أو باقة، انتبه لعلامتها، واسأل طبيبك عن أدويتك."
                : "The single tests on this page do not carry a fasting label. If you add other tests or a package, check theirs, and ask your doctor about your medicines."}
          </p>
          <p className="mt-3 text-[15px] leading-7 text-brand-secondary">
            {isArabic
              ? "النتيجة وحدها لا تكفي للتشخيص. راجعها مع طبيبك."
              : "A result alone is not a diagnosis. Go over it with your doctor."}
          </p>
        </section>
      ) : copy.prepare ? (
        <section className="mt-12 max-w-3xl">
          <SectionTitle>{isArabic ? "ماذا تجهّز قبل الزيارة" : "What to have ready"}</SectionTitle>
          <ul className="mt-4 list-disc space-y-2 ps-5 text-[15px] leading-7 text-brand-secondary">
            {copy.prepare.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <FaqSection title={isArabic ? "أسئلة متكررة" : "Common questions"} items={copy.faqItems ?? []} />
      <LinkGrid
        title={isArabic ? "صفحات قريبة" : "Related pages"}
        links={[
          ...getRelatedTopics(topic)
            .filter((item) => live.has(item.slug))
            .map((item) => ({
              href: buildLocalizedPath(locale, `/services/${item.category}/${item.slug}`),
              label: item.copy[locale].title,
            })),
          { href: buildLocalizedPath(locale, "/how-it-works"), label: isArabic ? "كيف نعمل" : "How it works" },
          { href: buildLocalizedPath(locale, "/coverage"), label: isArabic ? "مناطق الخدمة" : "Areas we serve" },
        ]}
      />
      <EmergencyNote locale={locale} className="mt-10" />
    </PageShell>
  );
}
