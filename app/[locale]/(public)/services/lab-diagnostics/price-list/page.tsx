import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Breadcrumbs, LinkGrid, PageIntro, PageShell, SectionTitle } from "@/components/public/PublicBlocks";
import { StructuredData } from "@/components/seo/StructuredData";
import { VisitActions } from "@/components/public/VisitActions";
import type { AppLocale } from "@/i18n";
import { formatCurrency } from "@/lib/formatting";
import { mapLabGroup, mapLabTest } from "@/lib/lab-catalog";
import { toLabPackageEntries } from "@/lib/lab-packages";
import { buildLocalizedPath, buildPublicPageMetadata } from "@/lib/seo";
import { buildOrganizationSchema, getServiceCategorySeoContent } from "@/lib/seo-content";
import { getPublicCatalog } from "@/lib/server/public-catalog";
import { listLiveTopics } from "@/lib/server/topic-entries";

export const revalidate = 3600;

const PATHNAME = "/services/lab-diagnostics/price-list";

interface LabPriceListPageProps {
  params: { locale: AppLocale };
}

export function generateMetadata({ params }: LabPriceListPageProps): Metadata {
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: PATHNAME,
    title: params.locale === "ar" ? "أسعار التحاليل المخبرية من البيت | كيورفي" : "Home lab test prices in Amman | Curevie",
    description:
      params.locale === "ar"
        ? "قائمة أسعار كل التحاليل وباقات الفحوصات مع سحب العينة من البيت في عمّان والزرقاء، مرتبة حسب النوع مع علامة الصيام."
        : "Prices of every lab test and package with sample collection at home in Amman and Zarqa, by type, with fasting labels.",
  });
}

export default async function LabPriceListPage({ params }: LabPriceListPageProps) {
  const { locale } = params;
  const isArabic = locale === "ar";
  const tLab = await getTranslations({ locale, namespace: "labCatalog" });
  const catalog = await getPublicCatalog();
  const labHref = buildLocalizedPath(locale, "/services/lab-diagnostics");

  const packages = catalog ? toLabPackageEntries(catalog.packages, locale) : [];
  const tests = catalog ? catalog.services.filter((item) => item.service_kind === "LAB" && !item.coming_soon) : [];
  const groups = catalog
    ? catalog.categories
        .filter((item) => item.service_kind === "LAB")
        .map((item) => ({
          ...mapLabGroup(item, locale),
          tests: tests.filter((test) => test.category_id === item.id).map((test) => mapLabTest(test, locale)),
        }))
        .filter((group) => group.tests.length > 0)
    : [];
  const fee = catalog?.labHomeVisitFee ?? 0;
  const updated = catalog ? new Intl.DateTimeFormat(isArabic ? "ar-JO-u-nu-latn" : "en-GB", {
    dateStyle: "long",
    timeZone: "Asia/Amman",
  }).format(catalog.fetchedAt) : null;

  return (
    <PageShell>
      <StructuredData data={buildOrganizationSchema(locale)} />
      <Breadcrumbs
        locale={locale}
        crumbs={[
          { name: isArabic ? "الخدمات" : "Services", pathname: "/services" },
          { name: getServiceCategorySeoContent("lab-diagnostics", locale).shortName, pathname: "/services/lab-diagnostics" },
          { name: isArabic ? "قائمة الأسعار" : "Price list", pathname: PATHNAME },
        ]}
      />
      <PageIntro
        title={isArabic ? "أسعار التحاليل المخبرية" : "Lab test prices"}
        paragraphs={[
          isArabic
            ? "كل الفحوصات التي يمكن طلبها مع سحب العينة من البيت، مرتبة حسب النوع. للبحث عن فحص وطلبه افتح صفحة التحاليل."
            : "Every test you can order with sample collection at home, by type. To search for a test and order it, open the lab tests page.",
          ...(fee > 0
            ? [
                isArabic
                  ? `يضاف إلى الفحوصات المفردة ${formatCurrency(fee, locale)} لسحب العينة من البيت، مرة واحدة على الطلب كله. الباقات سعرها يشمل الزيارة.`
                  : `Single tests add ${formatCurrency(fee, locale)} for collection at home, once for the whole order. Package prices include the visit.`,
              ]
            : []),
        ]}
      >
        {updated ? (
          <p className="mt-4 text-sm text-brand-secondary">
            {isArabic ? "حُدّثت الأسعار من النظام في" : "Prices read from our system on"} {updated}
          </p>
        ) : null}
        <VisitActions category="lab-diagnostics" />
        <Link
          href={labHref}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand-primary underline underline-offset-4"
        >
          {isArabic ? "ابحث عن فحص واطلبه" : "Find a test and order it"}
        </Link>
      </PageIntro>

      {groups.length ? (
        <nav aria-label={isArabic ? "أنواع الفحوصات" : "Test types"} className="mt-10">
          <ul className="flex flex-wrap gap-2">
            {groups.map((group) => (
              <li key={group.id}>
                <a
                  href={`#g-${group.id.slice(0, 8)}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-brand-border bg-white px-4 text-sm font-medium text-brand-primary hover:bg-[#f2f7f4]"
                >
                  {group.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {packages.length ? (
        <PriceTable
          id="packages"
          title={isArabic ? "الباقات (تشمل زيارة السحب)" : "Packages (collection visit included)"}
          rows={packages.map((item) => ({ id: item.id, name: item.name, note: item.description, price: item.price }))}
          locale={locale}
        />
      ) : null}
      {groups.map((group) => (
        <PriceTable
          key={group.id}
          id={`g-${group.id.slice(0, 8)}`}
          title={group.name}
          rows={group.tests.map((test) => ({
            id: test.id,
            name: test.name,
            note: test.requiresFasting ? tLab("fasting") : null,
            price: test.price,
          }))}
          locale={locale}
        />
      ))}

      <LinkGrid
        title={isArabic ? "فحوصات يكثر السؤال عنها" : "Tests people often ask about"}
        links={listLiveTopics(catalog, "lab-diagnostics").map((topic) => ({
          href: buildLocalizedPath(locale, `/services/${topic.category}/${topic.slug}`),
          label: topic.copy[locale].title,
        }))}
      />
    </PageShell>
  );
}

function PriceTable({
  id,
  title,
  rows,
  locale,
}: {
  id: string;
  title: string;
  rows: Array<{ id: string; name: string; note: string | null; price: number | null }>;
  locale: AppLocale;
}) {
  return (
    <section id={id} className="mt-10 scroll-mt-24">
      <SectionTitle>{title}</SectionTitle>
      <table className="mt-4 w-full border-collapse overflow-hidden rounded-2xl bg-white text-[15px]">
        <thead className="sr-only">
          <tr>
            <th scope="col">{locale === "ar" ? "الفحص" : "Test"}</th>
            <th scope="col">{locale === "ar" ? "السعر" : "Price"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-brand-border">
              <th scope="row" className="px-4 py-3 text-start font-medium leading-6">
                {row.name}
                {row.note ? <span className="block text-xs font-normal text-brand-secondary">{row.note}</span> : null}
              </th>
              <td className="whitespace-nowrap px-4 py-3 text-end font-semibold tabular-nums text-brand-primary">
                {row.price !== null ? formatCurrency(row.price, locale) : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
