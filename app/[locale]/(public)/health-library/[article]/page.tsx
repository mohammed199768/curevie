import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Breadcrumbs, EmergencyNote, LinkGrid, PageIntro, PageShell, SectionTitle } from "@/components/public/PublicBlocks";
import { StructuredData } from "@/components/seo/StructuredData";
import { VisitActions } from "@/components/public/VisitActions";
import type { AppLocale } from "@/i18n";
import { buildLocalizedPath, buildPublicPageMetadata } from "@/lib/seo";
import { buildArticleSchema, buildOrganizationSchema, getServiceCategorySeoContent } from "@/lib/seo-content";
import { fetchArticle } from "@/lib/server/health-library";

export const revalidate = 3600;

interface HealthArticlePageProps {
  params: { locale: AppLocale; article: string };
}

// Articles are written after the build, so each is rendered on its first visit and then cached.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: HealthArticlePageProps): Promise<Metadata> {
  setRequestLocale(params.locale);
  const article = await fetchArticle(params.article);
  if (!article) return {};
  const isArabic = params.locale === "ar";
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: `/health-library/${article.slug}`,
    title: `${isArabic ? article.title_ar : article.title_en} | ${isArabic ? "كيورفي" : "Curevie"}`,
    description: isArabic ? article.summary_ar : article.summary_en,
    ogType: "article",
  });
}

/** Article text uses three marks only: "## " for a heading, "- " for a list line, an empty line between blocks. */
function ArticleBody({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);

  return (
    <>
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <div key={index} className="pt-6">
              <SectionTitle>{block.slice(3)}</SectionTitle>
            </div>
          );
        }
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} className="list-disc space-y-2 ps-5">
              {lines.map((line) => (
                <li key={line}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={index}>{block}</p>;
      })}
    </>
  );
}

export default async function HealthArticlePage({ params }: HealthArticlePageProps) {
  const { locale } = params;
  setRequestLocale(locale);
  const isArabic = locale === "ar";
  const article = await fetchArticle(params.article);
  if (!article) notFound();

  const title = isArabic ? article.title_ar : article.title_en;
  const pathname = `/health-library/${article.slug}`;
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(isArabic ? "ar-JO-u-nu-latn" : "en-GB", { dateStyle: "long", timeZone: "Asia/Amman" }).format(
      new Date(value),
    );

  return (
    <PageShell>
      <StructuredData data={[buildOrganizationSchema(locale), buildArticleSchema(article, locale)]} />
      <Breadcrumbs
        locale={locale}
        crumbs={[
          { name: isArabic ? "المكتبة الصحية" : "Health library", pathname: "/health-library" },
          { name: title, pathname },
        ]}
      />
      <article>
        <PageIntro title={title} paragraphs={[isArabic ? article.summary_ar : article.summary_en]}>
          <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-brand-secondary">
            <div className="flex gap-1">
              <dt>{isArabic ? "كتبه:" : "Written by:"}</dt>
              <dd className="font-semibold">{article.author_name}</dd>
            </div>
            <div className="flex gap-1">
              <dt>{isArabic ? "راجعه طبياً:" : "Medically reviewed by:"}</dt>
              <dd className="font-semibold">
                {article.reviewer_name} ({article.reviewer_title})
              </dd>
            </div>
            <div className="flex gap-1">
              <dt>{isArabic ? "تاريخ المراجعة:" : "Reviewed on:"}</dt>
              <dd>
                <time dateTime={article.reviewed_at}>{formatDate(article.reviewed_at)}</time>
              </dd>
            </div>
          </dl>
        </PageIntro>
        <VisitActions category={article.service_slug} />
        <div className="mt-8 max-w-3xl space-y-4 text-base leading-8 text-brand-ink">
          <ArticleBody text={isArabic ? article.body_ar : article.body_en} />
        </div>
        {article.sources.length ? (
          <section className="mt-12 max-w-3xl">
            <SectionTitle>{isArabic ? "المصادر" : "Sources"}</SectionTitle>
            <ol className="mt-4 list-decimal space-y-2 ps-5 text-[15px] leading-7">
              {article.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} rel="noopener noreferrer" target="_blank" className="text-brand-primary underline">
                    {source.title}
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </article>
      <p className="mt-10 max-w-3xl text-sm leading-7 text-brand-secondary">
        {isArabic
          ? "هذه معلومات عامة ولا تغني عن استشارة الطبيب."
          : "This is general information and does not replace a doctor's advice."}
      </p>
      {article.service_slug ? (
        <LinkGrid
          title={isArabic ? "خدمة مرتبطة" : "Related service"}
          links={[
            {
              href: buildLocalizedPath(locale, `/services/${article.service_slug}`),
              label: getServiceCategorySeoContent(article.service_slug, locale).shortName,
            },
          ]}
        />
      ) : null}
      <EmergencyNote locale={locale} className="mt-10" />
    </PageShell>
  );
}
