import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AppProviders } from "@/components/providers/AppProviders";
import { defaultLocale, locales } from "@/i18n";
import { pickPublicMessages } from "@/lib/public-messages";
import { DEFAULT_SITE_DESCRIPTION, DEFAULT_SITE_TITLE } from "@/lib/seo";

export const metadata: Metadata = {
  title: DEFAULT_SITE_TITLE,
  description: DEFAULT_SITE_DESCRIPTION,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "كيورفي",
  },
  icons: {
    icon: "/pwa-192.png",
    shortcut: "/pwa-192.png",
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d4440",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: ReactNode;
  params: {
    locale: string;
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = params;

  if (!hasLocale(locales, locale)) {
    // The root layout reads the locale too. Without one it falls back to the request headers, which a static
    // route may not do, and the visitor gets a 500 instead of a 404 (for example on /unknown-file.txt).
    setRequestLocale(defaultLocale);
    notFound();
  }

  setRequestLocale(locale);

  const messages = (await import(`@/messages/${locale}.json`)).default;

  return (
    <div
      data-locale-root
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="min-h-screen"
    >
      <NextIntlClientProvider locale={locale} messages={pickPublicMessages(messages)}>
        <AppProviders>{children}</AppProviders>
      </NextIntlClientProvider>
    </div>
  );
}

