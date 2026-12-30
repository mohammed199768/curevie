import { PUBLIC_SERVICE_CATEGORIES } from "@/lib/public-service-categories";
import { buildAbsoluteUrl, getServicePageSeo, type SeoLocale } from "@/lib/seo";
import { getHomeSeoContent, getServiceCategorySeoContent } from "@/lib/seo-content";
import { SERVICE_TOPICS } from "@/lib/service-topics";

export const dynamic = "force-static";

/**
 * A plain-text list of the public pages (llmstxt.org). It only repeats what the pages say: no instructions to
 * readers and no claims of its own. Search engines do not require it.
 */
export function GET() {
  const section = (locale: SeoLocale) => {
    const page = (path: string, name: string, note?: string) =>
      `- [${name}](${buildAbsoluteUrl(`/${locale}${path}`)})${note ? `: ${note}` : ""}`;
    const isArabic = locale === "ar";
    return [
      `## ${isArabic ? "الصفحات بالعربية" : "Pages in English"}`,
      "",
      page("/services", isArabic ? "كل الخدمات والأسعار" : "All services and prices"),
      page("/how-it-works", isArabic ? "كيف نعمل" : "How it works"),
      page("/coverage", isArabic ? "مناطق الخدمة" : "Areas we serve"),
      page("/services/lab-diagnostics/price-list", isArabic ? "أسعار كل التحاليل" : "All lab test prices"),
      ...PUBLIC_SERVICE_CATEGORIES.map(({ slug }) =>
        page(`/services/${slug}`, getServiceCategorySeoContent(slug, locale).shortName, getServicePageSeo(slug, locale).description),
      ),
      ...SERVICE_TOPICS.map((topic) => page(`/services/${topic.category}/${topic.slug}`, topic.copy[locale].title)),
      page("/about", isArabic ? "عن كيورفي" : "About Curevie"),
      page("/contact", isArabic ? "تواصل معنا" : "Contact"),
      "",
    ].join("\n");
  };

  const body = [
    "# Curevie (كيورفي)",
    "",
    `> ${getHomeSeoContent("en").paragraphs.join(" ")}`,
    "",
    getHomeSeoContent("ar").paragraphs.join(" "),
    "",
    section("ar"),
    section("en"),
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
