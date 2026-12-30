"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { PrelaunchNoticeDialog } from "@/components/shared/PrelaunchNotice";
import { onGuestRequestDialogOpen } from "@/lib/analytics";
import { BOOKINGS_ENABLED } from "@/lib/launch";
import type { PublicServiceCategorySlug } from "@/lib/public-service-categories";
import { useBookingStore } from "@/lib/stores/booking.store";
import { cn } from "@/lib/utils";

const labels: Record<PublicServiceCategorySlug, { ar: string; en: string }> = {
  "medical-visits": { ar: "احجز زيارة طبيب منزلية", en: "Book a doctor home visit" },
  "home-nursing": { ar: "احجز زيارة تمريضية", en: "Book a home nursing visit" },
  "physical-therapy": { ar: "احجز جلسة علاج طبيعي", en: "Book a physical therapy session" },
  "occupational-therapy": { ar: "احجز جلسة علاج وظيفي", en: "Book an occupational therapy session" },
  imaging: { ar: "احجز تصويراً طبياً في البيت", en: "Book imaging at home" },
  "lab-diagnostics": { ar: "احجز سحب عينة من البيت", en: "Book a home sample collection" },
  "care-programs": { ar: "اطلب برنامج رعاية منزلية", en: "Request a home care program" },
};

interface VisitActionsProps {
  category?: PublicServiceCategorySlug | null;
  label?: string;
  compact?: boolean;
  comingSoon?: boolean;
  children?: ReactNode;
}

/** Only the label changes. Opening the shared wizard never alters an existing catalog selection. */
export function VisitActions({ category, label, compact, comingSoon, children }: VisitActionsProps) {
  const locale = useLocale();
  const t = useTranslations("homeExperience");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const setBookVisitOpen = useBookingStore((state) => state.setBookVisitOpen);
  const wantBookVisit = useBookingStore((state) => state.wantBookVisit);
  const lang = locale === "ar" ? "ar" : "en";
  const serviceLabel = category ? labels[category]?.[lang] : undefined;
  const bookingLabel = comingSoon
    ? lang === "ar" ? "احجز زيارة لخدمة أخرى" : "Book another home service"
    : label ?? serviceLabel ?? t("hero.requestCtaLive");

  function openVisit() {
    if (BOOKINGS_ENABLED) {
      setBookVisitOpen(true);
      return;
    }
    if (!noticeOpen) onGuestRequestDialogOpen({ service_slug: category ?? "medical-visits", locale });
    setNoticeOpen(true);
  }

  return (
    <div
      data-visit-actions
      className={cn(
        "flex min-w-0 flex-col items-stretch gap-3",
        compact ? "mt-auto pt-6" : "mt-6 sm:flex-row sm:flex-wrap sm:items-center",
        children && "mt-8",
      )}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={openVisit}
        onPointerEnter={wantBookVisit}
        onFocus={wantBookVisit}
        className={cn(
          "inline-flex min-h-12 w-full max-w-full items-center justify-center rounded-full bg-[#104d49] px-6 py-2 text-center text-sm font-semibold text-white transition hover:bg-[#304a43] hover:shadow-[0_8px_32px_-8px_rgba(16,77,73,0.4)]",
          category && "ring-1 ring-white/40",
          !compact && "sm:w-auto",
        )}
      >
        {BOOKINGS_ENABLED ? bookingLabel : t("hero.requestCta")}
      </button>
      <Link
        href={`/${locale}/register`}
        className={cn(
          "inline-flex min-h-12 w-full max-w-full items-center justify-center rounded-full border border-[#104d49]/20 bg-white px-6 py-2 text-center text-sm font-semibold text-[#104d49] transition hover:bg-[#f2f7f4]",
          !compact && "sm:w-auto",
        )}
      >
        {t("hero.secondaryCta")}
      </Link>
      {children}
      {!BOOKINGS_ENABLED && <PrelaunchNoticeDialog open={noticeOpen} onOpenChange={setNoticeOpen} />}
    </div>
  );
}
