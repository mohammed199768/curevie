import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getLocale } from "next-intl/server";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { defaultLocale, locales } from "@/i18n";
import {
  DEFAULT_SITE_DESCRIPTION,
  DEFAULT_SITE_TITLE,
  INDEXABLE_ROBOTS,
  SITE_URL,
} from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Curevie",
  title: DEFAULT_SITE_TITLE,
  description: DEFAULT_SITE_DESCRIPTION,
  manifest: "/manifest.json",
  robots: INDEXABLE_ROBOTS,
  icons: {
    // Not /icon.png: that is a white mark on nothing, invisible in search results and light browser tabs.
    icon: "/pwa-192.png",
    shortcut: "/pwa-192.png",
    apple: "/apple-touch-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const requestedLocale = await getLocale().catch(() => defaultLocale);
  const locale = hasLocale(locales, requestedLocale) ? requestedLocale : defaultLocale;
  const isArabic = locale === "ar";
  // No fallback id: local and staging builds must never report into the production property.
  const googleAnalyticsId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || undefined;

  return (
    <html lang={locale} dir={isArabic ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0d4440" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="كيورفي" />
      </head>
      <body>
        <Suspense fallback={null}>
          <GoogleAnalytics measurementId={googleAnalyticsId} />
        </Suspense>
        {children}
      </body>
    </html>
  );
}

