"use client";

import { Languages } from "lucide-react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

/** The same page in the other language. A real link, so search engines can follow it too. */
export function LocaleSwitcher() {
  const pathname = usePathname();
  const locale = useLocale();
  const targetLocale = locale === "en" ? "ar" : "en";
  const rest = pathname.split("/").filter(Boolean).slice(1);

  return (
    <Button asChild variant="outline" size="sm" className="gap-2">
      <Link
        href={`/${[targetLocale, ...rest].join("/")}`}
        hrefLang={targetLocale}
        replace
        aria-label={targetLocale === "ar" ? "العربية" : "English"}
      >
        <Languages className="h-4 w-4" />
        {targetLocale.toUpperCase()}
      </Link>
    </Button>
  );
}
