import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, LinkGrid, PageIntro, PageShell } from "@/components/public/PublicBlocks";
import { StructuredData } from "@/components/seo/StructuredData";
import { VisitActions } from "@/components/public/VisitActions";
import type { AppLocale } from "@/i18n";
import { buildLocalizedPath, buildPublicPageMetadata } from "@/lib/seo";
import { buildOrganizationSchema } from "@/lib/seo-content";
import { fetchPublishedArticles } from "@/lib/server/health-library";

export const revalidate = 3600;

interface HealthLibraryPageProps {
  params: { locale: AppLocale };
}

export async function generateMetadata({ params }: HealthLibraryPageProps): Promise<Metadata> {
  const isArabic = params.locale === "ar";
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/health-library",
    title: isArabic ? "مكتبة كيورفي الصحية" : "Curevie health library",
    description: isArabic
      ? "مقالات قصيرة عن الرعاية في البيت، كل مقال راجعه مختص مذكور باسمه."
      : "Short articles about care at home, each reviewed by a named clinician.",
    // Nothing to read yet means nothing to index.
    noindex: (await fetchPublishedArticles()).length === 0,
  });
}

export default async function HealthLibraryPage({ params }: HealthLibraryPageProps) {
  const { locale } = params;
  const isArabic = locale === "ar";
  const articles = await fetchPublishedArticles();
  const title = isArabic ? "المكتبة الصحية" : "Health library";

  return (
    <PageShell>
      <StructuredData data={buildOrganizationSchema(locale)} />
      <Breadcrumbs locale={locale} crumbs={[{ name: title, pathname: "/health-library" }]} />
      <PageIntro
        title={title}
        paragraphs={[
          articles.length
            ? isArabic
              ? "مقالات قصيرة عن الرعاية في البيت. كل مقال راجعه مختص، واسمه وتاريخ المراجعة مكتوبان فيه."
              : "Short articles about care at home. Each one was reviewed by a clinician whose name and review date are on it."
            : isArabic
              ? "نجهّز المقالات الأولى مع مختصين يراجعونها. لا ننشر أي مقال قبل المراجعة."
              : "We are preparing the first articles with the clinicians who review them. Nothing is published before review.",
        ]}
      />
      {articles.length ? (
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {articles.map((article) => (
            <li key={article.slug} className="flex min-w-0 flex-col rounded-2xl border border-brand-border bg-white p-6">
              <h2 className="text-lg font-bold leading-8">
                <Link
                  href={buildLocalizedPath(locale, `/health-library/${article.slug}`)}
                  className="text-brand-primary underline-offset-4 hover:underline"
                >
                  {isArabic ? article.title_ar : article.title_en}
                </Link>
              </h2>
              <p className="mt-2 text-[15px] leading-7 text-brand-secondary">
                {isArabic ? article.summary_ar : article.summary_en}
              </p>
              <VisitActions category={article.service_slug} compact />
            </li>
          ))}
        </ul>
      ) : <VisitActions />}
      <LinkGrid
        title={isArabic ? "خدماتنا" : "Our services"}
        links={[
          { href: buildLocalizedPath(locale, "/services"), label: isArabic ? "كل الخدمات والأسعار" : "All services and prices" },
          { href: buildLocalizedPath(locale, "/how-it-works"), label: isArabic ? "كيف نعمل" : "How it works" },
        ]}
      />
    </PageShell>
  );
}
