import type { Metadata } from "next";

export type SeoLocale = "en" | "ar";

export const SITE_NAME: Record<SeoLocale, string> = { ar: "كيورفي", en: "Curevie" };

const DEFAULT_SITE_SEO: Record<SeoLocale, { title: string; description: string }> = {
  en: {
    title: "Curevie | Home healthcare in Amman and Zarqa, Jordan",
    description:
      "Book a doctor visit, home nursing, lab tests or imaging at home in Amman and Zarqa. See every service and its price before you order.",
  },
  ar: {
    title: "كيورفي | رعاية صحية منزلية في عمّان والزرقاء",
    description:
      "احجز زيارة طبيب أو تمريض منزلي أو تحاليل أو أشعة في بيتك في عمّان والزرقاء، وشاهد كل خدمة وسعرها قبل الطلب.",
  },
};

/** Used by layouts, before a page sets its own title. */
export const DEFAULT_SITE_TITLE = DEFAULT_SITE_SEO.ar.title;
export const DEFAULT_SITE_DESCRIPTION = DEFAULT_SITE_SEO.ar.description;

type LocalizedSeo = Record<SeoLocale, { title: string; description: string }>;

const SERVICE_PAGE_SEO: Record<string, LocalizedSeo> = {
  "medical-visits": {
    en: {
      title: "Doctor home visits in Amman and Zarqa | Curevie",
      description:
        "Book a doctor to visit you at home in Amman or Zarqa, a doctor and nurse visit, or an online consultation. Prices are shown before you order.",
    },
    ar: {
      title: "دكتور منزلي: زيارة طبيب في عمّان والزرقاء | كيورفي",
      description:
        "اطلب طبيباً إلى بيتك في عمّان أو الزرقاء، أو زيارة طبيب مع ممرض، أو استشارة عن بُعد. السعر ظاهر قبل الطلب.",
    },
  },
  "home-nursing": {
    en: {
      title: "Home nursing in Amman and Zarqa: services and prices | Curevie",
      description:
        "Wound care, injections, IV cannula, urinary catheter, post-surgery and elderly care at home in Amman and Zarqa, with the price of each service.",
    },
    ar: {
      title: "تمريض منزلي في عمّان والزرقاء: الخدمات والأسعار | كيورفي",
      description:
        "غيار جروح، حقن، كانيولا، قسطرة بولية، رعاية ما بعد العمليات وكبار السن في بيتك في عمّان والزرقاء، مع سعر كل خدمة.",
    },
  },
  "physical-therapy": {
    en: {
      title: "Physical therapy at home in Amman and Zarqa | Curevie",
      description: "Home physical therapy sessions planned by Curevie: assessment, movement and balance, and recovery after surgery.",
    },
    ar: {
      title: "العلاج الطبيعي المنزلي في عمّان والزرقاء | كيورفي",
      description: "جلسات العلاج الطبيعي المنزلي من كيورفي: تقييم الحركة، تدريب التوازن، والتأهيل بعد العمليات.",
    },
  },
  "occupational-therapy": {
    en: {
      title: "Occupational therapy at home in Amman and Zarqa | Curevie",
      description: "Home occupational therapy planned by Curevie: daily living skills, home safety assessment and support for children.",
    },
    ar: {
      title: "العلاج الوظيفي المنزلي في عمّان والزرقاء | كيورفي",
      description: "العلاج الوظيفي المنزلي من كيورفي: مهارات الحياة اليومية، تقييم سلامة المنزل، ودعم الأطفال.",
    },
  },
  imaging: {
    en: {
      title: "X-ray, ultrasound and ECG at home in Amman | Curevie",
      description:
        "Mobile X-ray, ultrasound, Doppler, echocardiography and ECG at home in Amman and Zarqa. See the price of each exam before you order.",
    },
    ar: {
      title: "أشعة منزلية وألتراساوند وتخطيط قلب في عمّان | كيورفي",
      description:
        "أشعة سينية وألتراساوند ودوبلر وإيكو وتخطيط قلب في بيتك في عمّان والزرقاء. سعر كل فحص ظاهر قبل الطلب.",
    },
  },
  "lab-diagnostics": {
    en: {
      title: "Home lab tests and blood collection in Amman | Curevie",
      description:
        "Lab tests with sample collection at home in Amman and Zarqa: single tests and packages, with the price of each and whether you need to fast.",
    },
    ar: {
      title: "سحب دم منزلي وتحاليل من البيت في عمّان | كيورفي",
      description:
        "تحاليل مخبرية مع سحب العينة من بيتك في عمّان والزرقاء: فحوصات مفردة وباقات، مع سعر كل فحص وهل يحتاج صياماً.",
    },
  },
  "care-programs": {
    en: {
      title: "Home care programs: elderly and post-surgery | Curevie",
      description:
        "Monthly elderly care programs and post-surgical wound care sessions at home in Amman and Zarqa, each with one clear price.",
    },
    ar: {
      title: "برامج رعاية منزلية لكبار السن وبعد العمليات | كيورفي",
      description:
        "برامج شهرية لرعاية كبار السن وجلسات عناية بالجروح بعد العمليات في البيت في عمّان والزرقاء، ولكل برنامج سعر واحد واضح.",
    },
  },
};

type PublicPageMetadataInput = {
  locale: SeoLocale;
  pathname?: string;
  title: string;
  description: string;
  /** Pages that exist for visitors but are not ready for search results (for example an empty library). */
  noindex?: boolean;
  ogType?: "website" | "article";
};

const DEFAULT_SITE_URL = "https://www.curevie.net";
const INDEXABLE_GOOGLEBOT = {
  index: true,
  follow: true,
  "max-image-preview": "large" as const,
  "max-snippet": -1,
  "max-video-preview": -1,
};

function normalizeSiteUrl(url: string) {
  return url.replace(/\/+$/, "");
}

function normalizeSubPath(pathname: string = "") {
  if (!pathname || pathname === "/") {
    return "";
  }

  return pathname.startsWith("/") ? pathname : `/${pathname}`;
}

export const SITE_URL = normalizeSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || DEFAULT_SITE_URL,
);

export const INDEXABLE_ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: INDEXABLE_GOOGLEBOT,
};

export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  noarchive: true,
  googleBot: {
    index: false,
    follow: false,
    noarchive: true,
    noimageindex: true,
  },
};

export function getDefaultSiteSeo(locale: SeoLocale) {
  return DEFAULT_SITE_SEO[locale];
}

/** `comingSoon`: nothing on the page can be ordered yet, and the title says so. */
export function getServicePageSeo(slug: string, locale: SeoLocale = "en", comingSoon = false) {
  const seo = SERVICE_PAGE_SEO[slug]?.[locale] || DEFAULT_SITE_SEO[locale];
  if (!comingSoon) return seo;
  const soon = locale === "ar" ? "قريباً" : "coming soon";
  return {
    title: seo.title.replace(" | ", ` (${soon}) | `),
    description: `${seo.description} ${locale === "ar" ? "الخدمة ستتوفر قريباً." : "This service is coming soon."}`,
  };
}

export function getServicesPageSeo(locale: SeoLocale = "en") {
  return locale === "ar"
    ? {
        title: "خدمات الرعاية الصحية المنزلية وأسعارها | كيورفي",
        description:
          "كل خدمات كيورفي في مكان واحد: زيارات الطبيب، التمريض المنزلي، التحاليل، الأشعة وبرامج الرعاية في عمّان والزرقاء.",
      }
    : {
        title: "Home healthcare services and prices | Curevie",
        description:
          "All Curevie services in one place: doctor visits, home nursing, lab tests, imaging and care programs in Amman and Zarqa.",
      };
}

export function buildAbsoluteUrl(pathname: string = "/") {
  const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return new URL(normalizedPath, `${SITE_URL}/`).toString();
}

export function buildLocalizedPath(locale: SeoLocale, pathname: string = "") {
  return `/${locale}${normalizeSubPath(pathname)}`;
}

export function buildLocaleAlternates(pathname: string = "") {
  const normalizedPath = normalizeSubPath(pathname);

  return {
    en: buildAbsoluteUrl(`/en${normalizedPath}`),
    ar: buildAbsoluteUrl(`/ar${normalizedPath}`),
    "x-default": buildAbsoluteUrl(`/en${normalizedPath}`),
  };
}

export function buildPublicPageMetadata({
  locale,
  pathname = "",
  title,
  description,
  noindex = false,
  ogType = "website",
}: PublicPageMetadataInput): Metadata {
  const localizedPath = buildLocalizedPath(locale, pathname);
  const localizedUrl = buildAbsoluteUrl(localizedPath);
  const openGraphLocale = locale === "ar" ? "ar_JO" : "en_JO";
  const alternateLocale = locale === "ar" ? "en_JO" : "ar_JO";
  const socialImage = buildAbsoluteUrl(`/social/curevie-${locale}.png`);

  return {
    title,
    description,
    category: "healthcare",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: localizedUrl,
      languages: buildLocaleAlternates(pathname),
    },
    openGraph: {
      title,
      description,
      url: localizedUrl,
      siteName: SITE_NAME[locale],
      locale: openGraphLocale,
      alternateLocale: [alternateLocale],
      type: ogType,
      images: [{ url: socialImage, width: 1200, height: 630, alt: SITE_NAME[locale] }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
    robots: noindex ? { index: false, follow: true } : INDEXABLE_ROBOTS,
  };
}
