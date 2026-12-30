import createMiddleware from "next-intl/middleware";
import { defaultLocale, locales } from "./i18n";

export default createMiddleware({
  locales: [...locales],
  defaultLocale,
  localePrefix: "always",
  // The pages and the sitemap already carry hreflang; a second set in the Link header disagreed with them.
  alternateLinks: false,
});

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};

