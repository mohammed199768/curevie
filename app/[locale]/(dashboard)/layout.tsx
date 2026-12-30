import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { NOINDEX_ROBOTS } from "@/lib/seo";

// Patient-only pages: kept out of the index (and out of the sitemap) so Search Console
// does not report them as duplicates of the home page.
export const metadata: Metadata = {
  robots: NOINDEX_ROBOTS,
};

interface DashboardLayoutProps {
  children: ReactNode;
  params: { locale: string };
}

export default async function DashboardLayout({ children, params }: DashboardLayoutProps) {
  // The locale layout only sends what public pages use; account pages need the full set.
  const messages = (await import(`@/messages/${params.locale}.json`)).default;

  return (
    <NextIntlClientProvider locale={params.locale} messages={messages}>
      <DashboardShell>{children}</DashboardShell>
    </NextIntlClientProvider>
  );
}
