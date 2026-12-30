// In the browser bundle on purpose. As a server component it asked for the language before the page had set it,
// and Next.js then built every public page again on each visit instead of keeping a copy.
"use client";

import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";

export default function PublicNotFound() {
  const locale = useLocale();
  const t = useTranslations("notFoundPage");
  const links = [
    { href: `/${locale}`, label: t("home") },
    { href: `/${locale}/services`, label: t("services") },
    { href: `/${locale}/contact`, label: t("contact") },
  ];

  return (
    <section className="bg-brand-surface text-brand-ink">
      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:py-32">
        <p className="type-eyebrow text-brand-olive">404</p>
        <h1 className="type-section-title mt-4 text-brand-primary">{t("title")}</h1>
        <p className="type-body-lead mt-6 text-brand-secondary">{t("copy")}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-12 items-center rounded-full border border-brand-border bg-white px-6 text-sm font-semibold text-brand-primary transition hover:bg-[#f2f7f4]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
