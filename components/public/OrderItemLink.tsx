"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MAX_CASE_ITEMS } from "@/lib/api/cases";
import { readSelectedEntries, readSelectedIds, writeSelection } from "@/lib/catalog-selection";
import type { PublicCatalogEntry } from "@/lib/public-service-categories";

/**
 * "Book now" on an information page: adds the item to the visitor's saved picks and opens the category page,
 * where the picks are already selected and the usual order flow continues. Without JavaScript it is a plain link.
 */
export function OrderItemLink({ entry, href }: { entry: PublicCatalogEntry; href: string }) {
  const t = useTranslations("serviceExplorer");

  const addToSelection = () => {
    const ids = readSelectedIds();
    if (ids.includes(entry.id) || ids.length >= MAX_CASE_ITEMS) return;
    writeSelection([...ids, entry.id], { ...readSelectedEntries(), [entry.id]: entry });
  };

  return (
    <Link
      href={href}
      onClick={addToSelection}
      aria-label={`${t("actions.orderNow")}: ${entry.name}`}
      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-brand-primary px-6 text-sm font-semibold text-white transition hover:opacity-90"
    >
      {t("actions.orderNow")}
    </Link>
  );
}
