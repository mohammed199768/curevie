"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown, FlaskConical, Home, Plus, UtensilsCrossed } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatCurrency } from "@/lib/formatting";
import {
  fetchLabPackages,
  LAB_PACKAGE_NEED_ORDER,
  type LabPackageEntry,
  type LabPackageNeed,
} from "@/lib/lab-packages";
import { cn } from "@/lib/utils";

const NEED_LABEL_KEYS: Record<LabPackageNeed, string> = {
  diabetes: "needDiabetes",
  heart: "needHeart",
  women: "needWomen",
  men: "needMen",
  bones: "needBones",
  beauty: "needBeauty",
  kidneyLiver: "needKidneyLiver",
};

/** How many included tests a card names before "+N". */
const TESTS_PREVIEW = 4;

export interface LabPackagesProps {
  /** Admin category that holds the lab packages. */
  categoryId: string;
  isSelected: (id: string) => boolean;
  onToggle: (entry: LabPackageEntry) => void;
  /** The order already holds the maximum number of items: unpicked packages cannot be added. */
  limitReached?: boolean;
  className?: string;
}

/**
 * Lab packages above the single tests: quick need filters, then one card per package with its price,
 * what it is for, how many tests it holds and the tests themselves. Shows nothing when there are none.
 */
export function LabPackages({ categoryId, isSelected, onToggle, limitReached = false, className }: LabPackagesProps) {
  const locale = useLocale();
  const t = useTranslations("labCatalog");
  const [need, setNeed] = useState<LabPackageNeed | "all">("all");

  const packagesQuery = useQuery({
    queryKey: ["lab-packages", categoryId, locale],
    queryFn: () => fetchLabPackages(locale, categoryId),
    staleTime: 10 * 60 * 1000,
  });
  const packages = useMemo(() => packagesQuery.data || [], [packagesQuery.data]);
  // Only needs that at least one package answers get a filter.
  const needs = useMemo(
    () => LAB_PACKAGE_NEED_ORDER.filter((item) => packages.some((entry) => entry.needs.includes(item))),
    [packages],
  );
  const shown = need === "all" ? packages : packages.filter((entry) => entry.needs.includes(need));

  if (packagesQuery.isLoading) {
    return (
      <section className={cn("space-y-4", className)} aria-busy="true">
        <div className="app-shimmer h-7 w-40 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-64 rounded-[22px] border border-[#e3ece7] bg-white p-5">
              <div className="app-shimmer h-5 w-2/3 rounded-xl" />
              <div className="app-shimmer mt-3 h-4 w-full rounded-xl" />
              <div className="app-shimmer mt-2 h-4 w-4/5 rounded-xl" />
            </div>
          ))}
        </div>
      </section>
    );
  }
  // Packages are an extra on top of the single tests: if they cannot load, the tests below still work.
  if (packagesQuery.isError || !packages.length) return null;

  return (
    <section className={cn("space-y-5", className)} aria-labelledby="lab-packages-title">
      <div className="px-1">
        <h2 id="lab-packages-title" className="text-[22px] font-bold leading-8 text-[#12312d] md:text-[26px]">
          {t("packagesTitle")}
        </h2>
        <p className="mt-1 max-w-2xl text-[14.5px] leading-6 text-[#617672]">{t("packagesHint")}</p>
      </div>

      {needs.length > 1 ? (
        <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max gap-2" role="group" aria-label={t("packagesTitle")}>
            {(["all", ...needs] as const).map((item) => {
              const active = need === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setNeed(item)}
                  aria-pressed={active}
                  className={cn(
                    "app-press min-h-10 shrink-0 rounded-full border px-4 text-[14px] font-semibold transition-colors",
                    active
                      ? "border-[#104d49] bg-[#104d49] text-white shadow-[0_8px_20px_-12px_rgba(16,77,73,0.7)]"
                      : "border-[#dbe6e0] bg-white text-[#304a43] hover:border-[#104d49]/40",
                  )}
                >
                  {item === "all" ? t("needAll") : t(NEED_LABEL_KEYS[item])}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {shown.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((entry) => (
            <li key={entry.id}>
              <LabPackageCard
                entry={entry}
                selected={isSelected(entry.id)}
                disabled={limitReached && !isSelected(entry.id)}
                onToggle={() => onToggle(entry)}
                locale={locale}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-[22px] border border-[#e3ece7] bg-white p-5 text-center text-[14.5px] text-[#617672]">
          {t("packagesEmptyNeed")}
        </p>
      )}
    </section>
  );
}

function LabPackageCard({
  entry,
  selected,
  disabled,
  onToggle,
  locale,
}: {
  entry: LabPackageEntry;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
  locale: string;
}) {
  const t = useTranslations("labCatalog");
  const [open, setOpen] = useState(false);
  const preview = entry.includedServices.slice(0, TESTS_PREVIEW);
  const hidden = entry.includedServices.length - preview.length;

  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-[22px] border bg-white p-5 transition-[box-shadow,border-color]",
        "shadow-[0_22px_50px_-40px_rgba(15,79,72,0.45)] hover:shadow-[0_26px_60px_-38px_rgba(15,79,72,0.55)]",
        selected ? "border-[#104d49] ring-1 ring-[#104d49]" : "border-[#e3ece7]",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eef5e6] text-[#4a6b32]">
          <FlaskConical className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] font-bold leading-7 text-[#12312d]">{entry.name}</h3>
          {entry.description ? (
            <p className="mt-0.5 text-[13.5px] leading-[1.6] text-[#617672]">{entry.description}</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 text-[12.5px] font-semibold">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f0ee] px-2.5 py-1 text-[#104d49]">
          <FlaskConical className="h-3.5 w-3.5" />
          {t("packageTests", { count: entry.servicesCount })}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#eef5e6] px-2.5 py-1 text-[#3d5a2c]">
          <Home className="h-3.5 w-3.5" />
          {t("visitIncluded")}
        </span>
        {entry.requiresFasting ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4e0] px-2.5 py-1 text-[#8a5200]">
            <UtensilsCrossed className="h-3.5 w-3.5" />
            {t("fasting")}
          </span>
        ) : null}
      </div>

      {open ? (
        <ul className="mt-4 space-y-1.5 rounded-2xl bg-[#f6f9f7] p-3.5 text-[13.5px] leading-5 text-[#304a43]">
          {entry.includedServices.map((name, index) => (
            <li key={`${entry.id}-${index}`} className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5a7a50]" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {preview.map((name, index) => (
            <span
              key={`${entry.id}-${index}`}
              className="max-w-full truncate rounded-lg border border-[#e3ece7] bg-[#fafcfb] px-2 py-1 text-[12.5px] text-[#304a43]"
            >
              {name}
            </span>
          ))}
          {hidden > 0 ? (
            <span className="rounded-lg bg-[#f1f5f3] px-2 py-1 text-[12.5px] font-semibold text-[#617672]">+{hidden}</span>
          ) : null}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="mt-2 inline-flex min-h-9 w-fit items-center gap-1 text-[13.5px] font-semibold text-[#104d49] underline-offset-2 hover:underline"
      >
        {open ? t("hideTests") : t("showTests")}
        <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
      </button>

      <div className="flex-1" />

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#edf2ef] pt-4">
        <p className="text-[22px] font-bold tabular-nums leading-none text-[#104d49]">
          {entry.price === null ? t("priceOnRequest") : formatCurrency(entry.price, locale)}
        </p>
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-pressed={selected}
          aria-label={`${selected ? t("remove") : t("pickPackage")}: ${entry.name}`}
          className={cn(
            "app-press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-bold transition-colors disabled:opacity-45",
            selected ? "bg-[#104d49] text-white" : "bg-[#e6f0ee] text-[#104d49] hover:bg-[#d8e9e5]",
          )}
        >
          {selected ? <Check className="h-4 w-4" strokeWidth={2.6} /> : <Plus className="h-4 w-4" strokeWidth={2.4} />}
          {selected ? t("packagePicked") : t("pickPackage")}
        </button>
      </div>
    </article>
  );
}
