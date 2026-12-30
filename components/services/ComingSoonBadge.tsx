"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** The "coming soon" pill shown on services and service pages that cannot be ordered yet. */
export function ComingSoonBadge({ className }: { className?: string }) {
  const t = useTranslations("comingSoon");
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold leading-none text-amber-800",
        className,
      )}
    >
      {t("badge")}
    </span>
  );
}
