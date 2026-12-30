import Link from "next/link";
import type { ReactNode } from "react";
import { StructuredData } from "@/components/seo/StructuredData";
import { buildAbsoluteUrl, buildLocalizedPath, type SeoLocale } from "@/lib/seo";
import { buildBreadcrumbSchema, buildFaqSchema, type FaqItem } from "@/lib/seo-content";
import { cn } from "@/lib/utils";

/** Server-rendered building blocks shared by the public information pages. */

export type Crumb = { name: string; pathname: string };

/** The trail above a page title, with its structured data. The last crumb is the page itself. */
export function Breadcrumbs({ locale, crumbs }: { locale: SeoLocale; crumbs: Crumb[] }) {
  const all: Crumb[] = [{ name: locale === "ar" ? "الرئيسية" : "Home", pathname: "" }, ...crumbs];

  return (
    <nav aria-label={locale === "ar" ? "مسار الصفحة" : "Breadcrumb"}>
      <StructuredData
        data={buildBreadcrumbSchema(
          all.map((crumb) => ({
            name: crumb.name,
            url: buildAbsoluteUrl(buildLocalizedPath(locale, crumb.pathname)),
          })),
        )}
      />
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-brand-secondary">
        {all.map((crumb, index) => {
          const isLast = index === all.length - 1;
          return (
            <li key={crumb.pathname} className="flex items-center gap-2">
              {isLast ? (
                <span aria-current="page">{crumb.name}</span>
              ) : (
                <>
                  <Link
                    prefetch={false}
                    href={buildLocalizedPath(locale, crumb.pathname)}
                    className="inline-flex min-h-8 items-center font-medium text-brand-primary underline-offset-4 hover:underline"
                  >
                    {crumb.name}
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Title block at the top of a page. */
export function PageIntro({
  title,
  paragraphs,
  children,
}: {
  title: string;
  paragraphs: string[];
  children?: ReactNode;
}) {
  return (
    <div className="mt-6 max-w-3xl">
      <h1 className="type-section-title text-brand-primary">{title}</h1>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="type-body-lead mt-5 text-brand-secondary">
          {paragraph}
        </p>
      ))}
      {children}
    </div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-brand-surface text-brand-ink">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">{children}</div>
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-2xl font-bold leading-snug text-brand-ink md:text-[1.7rem]">{children}</h2>;
}

/** Visible questions and answers, with structured data built from the same items so the two cannot differ. */
export function FaqSection({ title, items, className }: { title: string; items: FaqItem[]; className?: string }) {
  if (!items.length) return null;

  return (
    <section className={cn("mt-12", className)}>
      <StructuredData data={buildFaqSchema(items)} />
      <SectionTitle>{title}</SectionTitle>
      <dl className="mt-5 grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.question} className="rounded-2xl border border-brand-border bg-white p-5">
            <dt className="text-base font-semibold leading-7 text-brand-ink">{item.question}</dt>
            <dd className="mt-2 text-[15px] leading-7 text-brand-secondary">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A row of links to other pages. */
// Long lists of links are not loaded ahead of a tap: on a phone that would download every page listed.
export function LinkGrid({ title, links }: { title: string; links: Array<{ href: string; label: string }> }) {
  if (!links.length) return null;

  return (
    <section className="mt-12">
      <SectionTitle>{title}</SectionTitle>
      <ul className="mt-5 flex flex-wrap gap-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              prefetch={false}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-full border border-brand-border bg-white px-5 py-2 text-[15px] font-semibold text-brand-primary transition hover:bg-[#f2f7f4]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shown on every service page: a home visit is never the answer to an emergency. */
export function EmergencyNote({ locale, className }: { locale: SeoLocale; className?: string }) {
  return (
    <p className={cn("rounded-2xl border border-[#eed2d2] bg-white px-5 py-4 text-[15px] leading-7 text-brand-ink", className)}>
      {locale === "ar" ? (
        <>
          في الحالات الطارئة اتصل على <a href="tel:911" className="font-bold underline">911</a> أو توجّه إلى أقرب مستشفى. لا تنتظر زيارة منزلية.
        </>
      ) : (
        <>
          In an emergency call <a href="tel:911" className="font-bold underline">911</a> or go to the nearest hospital. Do not wait for a home visit.
        </>
      )}
    </p>
  );
}
