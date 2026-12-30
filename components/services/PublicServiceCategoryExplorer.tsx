"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Check,
  ArrowRight,
  Brain,
  Crosshair,
  FlaskConical,
  Heart,
  Package2,
  Plus,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { toast } from "sonner";
import { ForwardChevron } from "@/components/app/ui";
import { LabPackages } from "@/components/lab/LabPackages";
import { LabFeeNote, LabTestBrowser } from "@/components/lab/LabTestBrowser";
import { Button } from "@/components/ui/button";
import { GuestServiceRequestDialog } from "@/components/services/GuestServiceRequestDialog";
import { PrelaunchInlineNotice, PrelaunchNoticeDialog } from "@/components/shared/PrelaunchNotice";
import { MAX_CASE_ITEMS } from "@/lib/api/cases";
import { useLabHomeVisitFee } from "@/lib/api/settings";
import {
  clearSelectionStorage,
  readSelectedEntries,
  readSelectedIds,
  writeSelection,
  type SelectedEntryMap,
} from "@/lib/catalog-selection";
import { fetchLabPackages, labVisitFeeApplies } from "@/lib/lab-packages";
import { BOOKINGS_ENABLED } from "@/lib/launch";
import { formatCurrency } from "@/lib/formatting";
import { useAuthStore } from "@/lib/stores/auth.store";
import { cn } from "@/lib/utils";
import {
  buildAuthRedirectHref,
  buildNewRequestHref,
  fetchPublicServiceCategoryCatalog,
  getCatalogEntryTypeLabel,
  getLocalPublicServiceCategoryCatalog,
  getPublicServiceCategory,
  getPublicServiceCategoryAnalyticsKind,
  isOrderableCatalogEntry,
  PUBLIC_SERVICE_CATEGORIES,
  toCatalogItemRef,
  type PublicCatalogEntry,
  type PublicServiceCategoryTranslationKey,
  type PublicServiceCategorySlug,
} from "@/lib/public-service-categories";
import { AppPreloader } from "@/components/shared/AppPreloader";
import { onGuestRequestDialogOpen, onServiceCategoryView } from "@/lib/analytics";

const categoryIcons = {
  medicalVisits: Stethoscope,
  nursingCare: Heart,
  homeNursing: Heart,
  physicalTherapy: Activity,
  occupationalTherapy: Brain,
  imaging: Crosshair,
  labDiagnostics: FlaskConical,
  carePrograms: Package2,
} as const;

const categoryTitleFallbacks: Record<PublicServiceCategoryTranslationKey, string> = {
  medicalVisits: "Medical Visits",
  nursingCare: "Home Nursing",
  homeNursing: "Home Nursing",
  physicalTherapy: "Physical Therapy",
  occupationalTherapy: "Occupational Therapy",
  imaging: "Radiology",
  labDiagnostics: "Lab Diagnostics",
  carePrograms: "Care Programs",
};
const INCLUDED_SERVICES_PREVIEW = 3;
export function PublicServiceCategoryExplorer({ slug }: { slug: PublicServiceCategorySlug }) {
  const locale = useLocale();
  const t = useTranslations("serviceExplorer");
  const tExplorer = useTranslations("serviceExplorer");
  const tSoon = useTranslations("comingSoon");
  const tOrders = useTranslations("orders");
  const tLab = useTranslations("labCatalog");
  const tInsurance = useTranslations("insurance");
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isArabic = locale === "ar";
  const eyebrowClass = isArabic
    ? "text-xs font-medium normal-case tracking-normal"
    : "text-[0.72rem] font-semibold uppercase tracking-[0.24em]";
  const heroBadgeClass = isArabic
    ? "text-xs font-medium normal-case tracking-normal"
    : "text-xs font-semibold uppercase tracking-[0.3em]";
  const navButtonLabelClass = isArabic
    ? "text-sm font-medium normal-case tracking-normal"
    : "text-sm font-semibold normal-case tracking-normal sm:text-xs sm:font-bold sm:tracking-wide";

  const category = getPublicServiceCategory(slug);
  const analyticsServiceKind = getPublicServiceCategoryAnalyticsKind(slug);
  // Lab tests are browsed as a tree, a few at a time; the full-category download is never used for them.
  const isLabCatalog = BOOKINGS_ENABLED && category?.serviceKind === "LAB";
  const labFee = useLabHomeVisitFee();
  const labPackagesCategoryId = isLabCatalog ? category?.packagesCategoryId : undefined;
  // Same query as the packages section (shared cache): the fee note only mentions packages when there are some.
  const labPackagesQuery = useQuery({
    queryKey: ["lab-packages", labPackagesCategoryId, locale],
    queryFn: () => fetchLabPackages(locale, labPackagesCategoryId as string),
    enabled: Boolean(labPackagesCategoryId),
    staleTime: 10 * 60 * 1000,
  });
  const hasLabPackages = Boolean(labPackagesQuery.data?.length);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const labSectionRef = useRef<HTMLElement | null>(null);
  const [guestRequestOpen, setGuestRequestOpen] = useState(false);
  const [selectedEntryIds, setSelectedEntryIds] = useState<Set<string>>(() => new Set());
  // Copies of the picked entries, so picks made in another category or on another lab page still reach the order.
  const [selectedCache, setSelectedCache] = useState<SelectedEntryMap>({});

  // The saved selection is read after mount: the server-rendered page has no selection, so reading it during
  // the first render would not match the HTML (hydration error) for a visitor who already picked something.
  useEffect(() => {
    setSelectedEntryIds(new Set(readSelectedIds()));
    setSelectedCache(readSelectedEntries());
  }, []);
  const dataQuery = useQuery({
    queryKey: ["public-category-explorer", slug, locale],
    queryFn: () => fetchPublicServiceCategoryCatalog(slug, locale),
    enabled: !isLabCatalog,
    // Before launch the local seed is shown instantly; once ordering is live only real items are listed.
    initialData: BOOKINGS_ENABLED ? undefined : () => getLocalPublicServiceCategoryCatalog(slug, locale),
    initialDataUpdatedAt: 0,
    staleTime: 10 * 60 * 1000,
  });

  const resolveCategoryTitle = (translationKey: PublicServiceCategoryTranslationKey) => {
    const key = `categories.${translationKey}.title` as const;

    try {
      const label = t(key);
      return label && label !== key ? label : categoryTitleFallbacks[translationKey];
    } catch {
      return categoryTitleFallbacks[translationKey];
    }
  };

  const entries = useMemo(() => {
    return dataQuery.data?.entries || [];
  }, [dataQuery.data?.entries]);

  const filteredEntries = entries;
  // What the order dialog can list: this page's entries plus the picked ones that are not on this page.
  const requestEntries = useMemo(() => {
    const byId = new Map<string, PublicCatalogEntry>(entries.map((entry) => [entry.id, entry]));
    Object.values(selectedCache).forEach((entry) => {
      if (selectedEntryIds.has(entry.id) && !byId.has(entry.id)) byId.set(entry.id, entry);
    });
    return [...byId.values()];
  }, [entries, selectedCache, selectedEntryIds]);
  const selectedEntries = useMemo(
    () => requestEntries.filter((entry) => selectedEntryIds.has(entry.id) && isOrderableCatalogEntry(entry)),
    [requestEntries, selectedEntryIds],
  );
  const preSelectedEntryIds = useMemo(() => selectedEntries.map((entry) => entry.id), [selectedEntries]);
  const selectionLimitReached = selectedEntryIds.size >= MAX_CASE_ITEMS;
  // The visit fee comes with single lab tests; a lab package's price already includes it.
  const labFeeApplies = labVisitFeeApplies(selectedEntries);
  const selectedTotal =
    selectedEntries.reduce((sum, entry) => sum + Number(entry.price || 0), 0) + (labFeeApplies ? labFee : 0);

  const toggleEntry = (entry: PublicCatalogEntry) => {
    const nextIds = new Set(selectedEntryIds);
    const nextCache = { ...selectedCache };
    if (nextIds.has(entry.id)) {
      nextIds.delete(entry.id);
      delete nextCache[entry.id];
    } else {
      if (nextIds.size >= MAX_CASE_ITEMS) {
        toast.error(t("maxSelectionHint", { max: MAX_CASE_ITEMS }));
        return;
      }
      nextIds.add(entry.id);
      nextCache[entry.id] = entry;
    }
    setSelectedEntryIds(nextIds);
    setSelectedCache(nextCache);
    writeSelection([...nextIds], nextCache);
  };

  const clearSelection = () => {
    clearSelectionStorage();
    setSelectedEntryIds(new Set());
    setSelectedCache({});
  };

  const handleGuestRequestOpenChange = (open: boolean) => {
    setGuestRequestOpen(open);

    // Before launch the dialog is only an announcement, so the selection is reset when it closes.
    if (!open && !BOOKINGS_ENABLED) {
      clearSelection();
    }
  };

  useLayoutEffect(() => {
    if (typeof window === "undefined") return undefined;

    gsap.registerPlugin(ScrollTrigger);

    const context = gsap.context(() => {
      const heroBadge = rootRef.current?.querySelector("[data-explorer-hero-badge]");
      const heroTitle = rootRef.current?.querySelector("[data-explorer-hero-title]");
      const heroCopy = rootRef.current?.querySelector("[data-explorer-hero-copy]");
      const heroActions = Array.from(rootRef.current?.querySelectorAll("[data-explorer-hero-actions] > *") || []);
      const heroNav = rootRef.current?.querySelector("[data-explorer-hero-nav]");
      const catalogGrid = rootRef.current?.querySelector("[data-catalog-grid]");
      const catalogCards = Array.from(rootRef.current?.querySelectorAll("[data-catalog-card]") || []);

      if (heroBadge || heroTitle || heroCopy || heroActions.length || heroNav) {
        const timeline = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.85 } });

        if (heroBadge) timeline.from(heroBadge, { y: 22, autoAlpha: 0 });
        if (heroTitle) timeline.from(heroTitle, { y: 32, autoAlpha: 0 }, "-=0.45");
        if (heroCopy) timeline.from(heroCopy, { y: 28, autoAlpha: 0 }, "-=0.45");
        if (heroActions.length) timeline.from(heroActions, { y: 18, autoAlpha: 0, stagger: 0.08 }, "-=0.4");
        if (heroNav) timeline.from(heroNav, { y: 18, autoAlpha: 0 }, "-=0.4");
      }

      if (catalogGrid && catalogCards.length) {
        gsap.from(catalogCards, {
          y: 46,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: catalogGrid,
            start: "top 80%",
          },
        });
      }
    }, rootRef);

    return () => context.revert();
  }, [slug]);

  useEffect(() => {
    if (!analyticsServiceKind) {
      return;
    }

    onServiceCategoryView({
      service_slug: slug,
      service_kind: analyticsServiceKind,
      locale,
    });
  }, [analyticsServiceKind, locale, slug]);

  if (!category) {
    return null;
  }

  const CategoryIcon = categoryIcons[category.translationKey];
  const secondaryHref = isAuthenticated
    ? `/${locale}/dashboard`
    : buildAuthRedirectHref(locale, selectedEntries.map(toCatalogItemRef), "register");

  const categoryTitle = resolveCategoryTitle(category.translationKey);
  const categorySubtitle = t(`categories.${category.translationKey}.subtitle`);
  const categoryStory = t(`categories.${category.translationKey}.story`);
  // Everything listed here is still "coming soon": the page shows it, and nothing can be ordered yet.
  const categoryComingSoon =
    BOOKINGS_ENABLED && !isLabCatalog && !dataQuery.isLoading && entries.length > 0 && !entries.some(isOrderableCatalogEntry);
  const canOpenGuestRequest =
    isLabCatalog || (filteredEntries.length > 0 && !dataQuery.isLoading && !categoryComingSoon);
  const insuranceHref = isAuthenticated
    ? `/${locale}/requests/insurance`
    : `/${locale}/login?redirect=${encodeURIComponent(`/${locale}/requests/insurance`)}`;
  const startRequestLabel = categoryComingSoon
    ? tSoon("badge")
    : BOOKINGS_ENABLED
      ? t("actions.orderNow")
      : t("actions.startRequest");

  const openGuestRequestDialog = () => {
    if (!canOpenGuestRequest) return;

    // Lab tests are picked from the tree first; with nothing picked the button leads to the tests.
    if (isLabCatalog && !selectedEntries.length) {
      toast.info(tLab("pickFirst"));
      labSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    // Logged-in patients order from their dashboard so the order lands on their account.
    if (BOOKINGS_ENABLED && isAuthenticated) {
      const items = selectedEntries.map(toCatalogItemRef);
      clearSelection();
      router.push(buildNewRequestHref(locale, items));
      return;
    }

    if (!guestRequestOpen) {
      onGuestRequestDialogOpen({
        service_slug: slug,
        locale,
      });
    }

    setGuestRequestOpen(true);
  };

  return (
    <div
      ref={rootRef}
      className="min-h-screen bg-[#f8f6ef] pb-16 text-slate-950"
      style={{
        backgroundImage: `radial-gradient(circle at top left, ${category.theme.accent}18, transparent 20%), radial-gradient(circle at 88% 12%, ${category.theme.base}14, transparent 18%), linear-gradient(180deg, #f8f6ef 0%, #fbfcfa 46%, #f7faf8 100%)`,
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-12">
        <div
          className="overflow-hidden rounded-[2.4rem] border border-white/70"
          style={{
            background: `linear-gradient(135deg, ${category.theme.base} 0%, ${category.theme.secondary} 58%, #0f172a 100%)`,
            boxShadow: `0 36px 120px -60px ${category.theme.shadow}`,
          }}
        >
          <div className="relative overflow-hidden px-4 py-6 md:px-8 md:py-12">
            <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: category.theme.accent }} />
            <div className="absolute -right-10 top-12 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-white/5 blur-3xl" />

            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-8">
              <div className="relative z-10 min-w-0">
                <div
                  data-explorer-hero-badge
                  className={cn(
                    "inline-flex min-h-11 items-center gap-3 rounded-full border border-white/16 bg-white/10 px-4 py-2 text-white backdrop-blur",
                    heroBadgeClass,
                  )}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-900">
                    <CategoryIcon className="h-4 w-4" />
                  </span>
                  {t(`categories.${category.translationKey}.eyebrow`)}
                </div>

                <div data-explorer-hero-title className="mt-6 min-w-0 max-w-full">
                  <div className={cn("text-white", isArabic ? "text-xs font-medium normal-case tracking-normal" : "text-sm font-semibold uppercase tracking-[0.24em]")}>
                    Curevie
                  </div>
                  <h1 className="type-section-title mt-4 max-w-full text-white">
                    {categoryTitle}
                  </h1>
                </div>

                <p
                  data-explorer-hero-copy
                  className="mt-5 max-w-2xl whitespace-normal break-words text-sm leading-7 text-white md:text-base md:leading-8"
                >
                  {categorySubtitle}
                </p>

                <div data-explorer-hero-actions className="mt-8 flex flex-col gap-3 md:flex-row md:flex-wrap">
                  <Button
                    type="button"
                    className="min-h-12 rounded-full border border-white/14 px-6 text-sm font-semibold text-white hover:opacity-90"
                    style={{ backgroundColor: category.theme.accent }}
                    onClick={openGuestRequestDialog}
                    disabled={!canOpenGuestRequest}
                  >
                    {startRequestLabel}
                  </Button>
                  <Button asChild variant="outline" className="min-h-12 rounded-full border-white/15 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/15">
                    <Link href={secondaryHref}>
                      {isAuthenticated ? t("actions.goToDashboard") : t("actions.createAccount")}
                    </Link>
                  </Button>
                </div>
                {categoryComingSoon ? (
                  <p className="mt-5 w-fit rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white">
                    {tSoon("categoryNote")}
                  </p>
                ) : null}
                {BOOKINGS_ENABLED ? null : (
                  <PrelaunchInlineNotice className="mt-5 border-white/15 bg-white/10 text-white shadow-none [&_p]:text-white/75 [&_p.font-semibold]:text-white [&_a]:bg-white [&_a]:text-[#104d49]" />
                )}

                <div
                  className="relative mt-6 w-full"
                  style={{ "--nav-bg": category.theme.secondary } as CSSProperties}
                >
                  <div
                    className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 rounded-s-full"
                    style={{
                      background: `linear-gradient(to right, ${category.theme.secondary}, transparent)`,
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 rounded-e-full"
                    style={{
                      background: `linear-gradient(to left, ${category.theme.secondary}, transparent)`,
                    }}
                  />

                  <div
                    data-explorer-hero-nav
                    dir={isArabic ? "rtl" : "ltr"}
                    className="overflow-x-auto scrollbar-hide [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-4 py-1.5"
                  >
                    <div className="flex gap-2 w-max mx-auto">
                      {PUBLIC_SERVICE_CATEGORIES.map((navCat) => {
                      const NavIcon = categoryIcons[navCat.translationKey];
                      const isActive = navCat.slug === slug;

                      return (
                        <Button
                          key={navCat.slug}
                          asChild
                          variant="ghost"
                          className={cn(
                            "min-h-11 shrink-0 rounded-full px-4 py-2 transition-all",
                            navButtonLabelClass,
                            isActive
                              ? "bg-white text-slate-950 shadow-sm hover:bg-white/90"
                              : "text-white/80 hover:bg-white/15 hover:text-white",
                          )}
                        >
                          <Link href={`/${locale}/services/${navCat.slug}`}>
                            <NavIcon className="me-2 h-4 w-4" />
                            {resolveCategoryTitle(navCat.translationKey)}
                          </Link>
                        </Button>
                      );
                    })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {isLabCatalog ? (
          <section ref={labSectionRef} className="mt-8 scroll-mt-24 space-y-4">
            <Link
              href={insuranceHref}
              className="app-press flex min-h-[76px] items-center gap-3 rounded-2xl border border-[#cfe0d3] bg-white p-4 shadow-[0_18px_44px_-36px_rgba(15,79,72,0.35)]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e6f0ee] text-[#104d49]">
                <ShieldCheck className="h-6 w-6" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-bold leading-6 text-[#12312d]">{tInsurance("cta")}</span>
                <span className="mt-0.5 block text-[13.5px] leading-5 text-[#617672]">
                  {isAuthenticated ? tInsurance("ctaHint") : tInsurance("ctaHintGuest")}
                </span>
              </span>
              <ForwardChevron className="h-5 w-5 shrink-0 text-[#617672]" />
            </Link>
            {labPackagesCategoryId ? (
              <LabPackages
                categoryId={labPackagesCategoryId}
                isSelected={(id) => selectedEntryIds.has(id)}
                onToggle={toggleEntry}
                limitReached={selectionLimitReached}
                className="pt-2"
              />
            ) : null}
            {hasLabPackages ? (
              <div className="px-1 pt-4">
                <h2 className="text-[22px] font-bold leading-8 text-[#12312d] md:text-[26px]">{tLab("singleTestsTitle")}</h2>
                <p className="mt-1 text-[14.5px] leading-6 text-[#617672]">{tLab("singleTestsHint")}</p>
              </div>
            ) : null}
            <LabFeeNote fee={labFee} withPackages={hasLabPackages} />
            <LabTestBrowser
              tone="public"
              isSelected={(id) => selectedEntryIds.has(id)}
              onToggle={toggleEntry}
              limitReached={selectionLimitReached}
            />
          </section>
        ) : dataQuery.isLoading ? (
          <section data-catalog-grid className="mt-8">
            <AppPreloader
              variant="page"
              title={categoryTitle}
              description={categoryStory}
              blockCount={4}
              className="border-[#dae5df] bg-white/90"
            />
          </section>
        ) : dataQuery.isError ? (
          <section className="mt-8 rounded-[2rem] border border-[#eed2d2] bg-white p-8 text-center shadow-[0_22px_70px_-56px_rgba(15,79,72,0.26)]">
            <div className={cn(isArabic ? "text-xs font-medium normal-case tracking-normal text-[#9f6b6b]" : "text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-[#9f6b6b]")}>
              {t("error.eyebrow")}
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-slate-950">{t("error.title")}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">{t("error.copy")}</p>
            <Button
              type="button"
              className="mt-6 rounded-full bg-slate-950 px-6 text-white hover:bg-slate-800"
              onClick={() => dataQuery.refetch()}
            >
              {t("error.retry")}
            </Button>
          </section>
        ) : filteredEntries.length === 0 ? (
          <section className="mt-8 rounded-[2rem] border border-[#dae5df] bg-white p-8 text-center shadow-[0_22px_70px_-56px_rgba(15,79,72,0.26)]">
            <div className={cn(eyebrowClass)} style={{ color: category.theme.muted }}>
              {t("empty.eyebrow")}
            </div>
            <h2 className="mt-4 text-2xl font-semibold text-slate-950">{t("empty.title")}</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-600">{t("empty.copy")}</p>
          </section>
        ) : (
          <section data-catalog-grid className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredEntries.map((entry) => {
              const isSelected = selectedEntryIds.has(entry.id);
              const isSelectable = !BOOKINGS_ENABLED || isOrderableCatalogEntry(entry);
              const isComingSoon = BOOKINGS_ENABLED && Boolean(entry.comingSoon);
              const typeLabel = getCatalogEntryTypeLabel(entry, tOrders);

              return (
                <motion.article
                  key={entry.id}
                  data-catalog-card
                  onClick={() => {
                    if (isSelectable) toggleEntry(entry);
                  }}
                  whileHover={{ y: -7, scale: 1.008 }}
                  transition={{ type: "spring", stiffness: 220, damping: 20 }}
                  className={cn("h-full", isSelectable ? "cursor-pointer" : "cursor-default")}
                >
                  <div
                    className="relative flex h-full min-h-[180px] flex-col overflow-hidden rounded-2xl border border-white bg-white"
                    style={{
                      background: "rgba(255, 255, 255, 0.96)",
                      boxShadow: `0 24px 60px -48px ${category.theme.shadow}`,
                      outline: isSelected ? `2px solid ${category.theme.base}` : "none",
                      outlineOffset: isSelected ? "-2px" : "0px",
                    }}
                  >
                    <div className="relative flex h-full flex-col gap-2 p-3">
                      {isSelected ? (
                        <div
                          className="absolute start-2 top-2 flex h-6 w-6 items-center justify-center rounded-full text-white"
                          style={{ backgroundColor: category.theme.base }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </div>
                      ) : null}

                      <div className="flex items-center justify-between gap-2 ps-8">
                        <span className="truncate text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                          {entry.categoryName || t("labels.curatedForHome")}
                        </span>
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                          style={{ backgroundColor: category.theme.base }}
                        >
                          {typeLabel}
                        </span>
                      </div>

                      <h3 className="min-h-[2.5rem] text-sm font-semibold leading-snug text-gray-800 line-clamp-2">
                        {entry.name}
                      </h3>

                      {entry.type === "package" && entry.includedServices.length ? (
                        <div className="space-y-0.5 text-[11px] leading-4 text-gray-500">
                          <p className="font-semibold text-gray-600">
                            {t("labels.includedServicesCount", { count: entry.servicesCount })}
                          </p>
                          <ul className="list-disc space-y-0.5 ps-4">
                            {entry.includedServices.slice(0, INCLUDED_SERVICES_PREVIEW).map((name, index) => (
                              <li key={`${entry.id}-${index}`} className="line-clamp-1">{name}</li>
                            ))}
                          </ul>
                          {entry.includedServices.length > INCLUDED_SERVICES_PREVIEW ? (
                            <p>{t("labels.moreServices", { count: entry.includedServices.length - INCLUDED_SERVICES_PREVIEW })}</p>
                          ) : null}
                        </div>
                      ) : null}

                      {isComingSoon ? (
                        <span className="w-fit rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          {tSoon("itemNote")}
                        </span>
                      ) : BOOKINGS_ENABLED && entry.price !== null ? (
                        <p className="text-xs font-semibold text-gray-600">{formatCurrency(entry.price, locale)}</p>
                      ) : null}

                      {BOOKINGS_ENABLED && !isComingSoon && entry.type === "package" && entry.savings !== null ? (
                        <span className="w-fit rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          {t("labels.youSave", { amount: formatCurrency(entry.savings, locale) })}
                        </span>
                      ) : null}

                      <div className="flex-1" />

                      <button
                        type="button"
                        disabled={!isSelectable}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleEntry(entry);
                        }}
                        className="flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        style={{
                          backgroundColor: isSelected ? "#16a34a" : category.theme.base,
                        }}
                      >
                        {isComingSoon ? (
                          tSoon("badge")
                        ) : isSelected ? (
                          <>
                            <Check className="h-3 w-3" />
                            {tExplorer("selectedCard")}
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            {tExplorer("selectCard")}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </section>
        )}

        <section className="mt-10">
          <div
            className="overflow-hidden rounded-[2rem] border border-[#dbe6e0] px-5 py-6 shadow-[0_28px_80px_-58px_rgba(15,79,72,0.26)] sm:px-6"
            style={{
              background: `linear-gradient(135deg, ${category.theme.soft} 0%, #ffffff 100%)`,
            }}
          >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
              <div>
                <div className={cn(eyebrowClass)} style={{ color: category.theme.muted }}>
                  {BOOKINGS_ENABLED ? t("bottomBandLive.eyebrow") : t("bottomBand.eyebrow")}
                </div>
                <h2 className="mt-3 text-2xl font-semibold text-[#12312d]">
                  {categoryComingSoon
                    ? tSoon("categoryNote")
                    : BOOKINGS_ENABLED
                      ? t("bottomBandLive.title")
                      : t("bottomBand.title")}
                </h2>
                {categoryComingSoon ? null : (
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-[#617672]">
                    {BOOKINGS_ENABLED ? t("bottomBandLive.copy") : t("bottomBand.copy")}
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  type="button"
                  className="min-h-11 rounded-full px-5 text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: category.theme.base }}
                  onClick={openGuestRequestDialog}
                  disabled={!canOpenGuestRequest}
                >
                  {startRequestLabel}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
                <Button asChild variant="outline" className="min-h-11 rounded-full border-[#dbe6e0] bg-white px-5 text-sm font-semibold text-[#12312d] hover:bg-white">
                  <Link href={`/${locale}`}>{t("actions.backHome")}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-[100] border-t border-gray-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur-sm transition-transform duration-300 safe-area-pb",
          selectedEntryIds.size > 0 ? "translate-y-0" : "translate-y-full",
        )}
        style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <div className="min-w-0 text-gray-700">
            <p className="text-sm font-medium">
              {selectedEntryIds.size} {tExplorer("selectedCount")}
              {BOOKINGS_ENABLED && selectedEntries.length ? (
                <span className="ms-2 font-bold tabular-nums text-[#12312d]">· {formatCurrency(selectedTotal, locale)}</span>
              ) : null}
            </p>
            {BOOKINGS_ENABLED && labFeeApplies && labFee > 0 ? (
              <p className="mt-0.5 text-xs leading-4 text-[#4a6b32]">
                {tLab("feeIncluded", { amount: formatCurrency(labFee, locale) })}
              </p>
            ) : null}
          </div>
          <Button
            onClick={openGuestRequestDialog}
            className="shrink-0 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: category.theme.base }}
          >
            {tExplorer("completeRequest")}
          </Button>
        </div>
      </div>

      {BOOKINGS_ENABLED ? (
        <GuestServiceRequestDialog
          open={guestRequestOpen}
          onOpenChange={handleGuestRequestOpenChange}
          entries={isLabCatalog ? selectedEntries : requestEntries}
          preSelectedEntryIds={preSelectedEntryIds}
          serviceSlug={slug}
          categoryTitle={categoryTitle}
          categoryTheme={category.theme}
          onOrderCreated={clearSelection}
        />
      ) : (
        <PrelaunchNoticeDialog
          open={guestRequestOpen}
          onOpenChange={handleGuestRequestOpenChange}
        />
      )}
    </div>
  );
}
