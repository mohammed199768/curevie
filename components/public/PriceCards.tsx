import { getTranslations } from "next-intl/server";
import { OrderItemLink } from "@/components/public/OrderItemLink";
import { formatCurrency } from "@/lib/formatting";
import { isOrderableCatalogEntry, type PublicCatalogEntry } from "@/lib/public-service-categories";

/** Catalog items of an information page with their live prices. */
export async function PriceCards({
  entries,
  orderHref,
  locale,
}: {
  entries: PublicCatalogEntry[];
  orderHref: string;
  locale: string;
}) {
  const t = await getTranslations({ locale, namespace: "serviceExplorer" });
  const tLab = await getTranslations({ locale, namespace: "labCatalog" });

  return (
    <ul className="mt-5 space-y-3">
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <h3 className="text-[17px] font-semibold leading-7 text-brand-ink">{entry.name}</h3>
            {entry.description ? (
              <p className="mt-1 text-[15px] leading-7 text-brand-secondary">{entry.description}</p>
            ) : null}
            {entry.type === "package" && entry.includedServices.length ? (
              <p className="mt-1 text-sm leading-6 text-brand-secondary">
                <span className="font-semibold">{t("labels.includedServices")}: </span>
                {entry.includedServices.join(" · ")}
              </p>
            ) : null}
            {entry.type === "service" && entry.requiresFasting ? (
              <p className="mt-2 w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                {tLab("fasting")}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
            {entry.price !== null ? (
              <p className="text-lg font-bold tabular-nums text-brand-primary">{formatCurrency(entry.price, locale)}</p>
            ) : null}
            {isOrderableCatalogEntry(entry) ? <OrderItemLink entry={entry} href={orderHref} /> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
