import type { Metadata } from "next";
import { Breadcrumbs, EmergencyNote, FaqSection, LinkGrid, PageIntro, PageShell, SectionTitle } from "@/components/public/PublicBlocks";
import { StructuredData } from "@/components/seo/StructuredData";
import type { AppLocale } from "@/i18n";
import { buildLocalizedPath, buildPublicPageMetadata } from "@/lib/seo";
import { buildHowToOrderVideoSchema, buildOrganizationSchema, HOW_TO_ORDER_VIDEO } from "@/lib/seo-content";

interface HowItWorksPageProps {
  params: { locale: AppLocale };
}

const COPY = {
  ar: {
    title: "كيف تعمل كيورفي؟",
    metaTitle: "كيف تعمل كيورفي: من الطلب إلى التقرير | كيورفي",
    metaDescription: "خطوات طلب زيارة منزلية من كيورفي: اختيار الخدمة، تأكيد الهاتف، العنوان، الدفع بكليك، ثم الزيارة والتقرير.",
    intro: [
      "كيورفي تنسّق الرعاية في البيت. لسنا مستشفى ولا عيادة: نستقبل طلبك، ونرتّب المختص المناسب والموعد، ونتابع الطلب حتى يصلك التقرير.",
    ],
    stepsTitle: "الخطوات",
    steps: [
      ["اختر الخدمة", "من صفحة الخدمات، وسعر كل خدمة ظاهر. يمكنك جمع أكثر من خدمة في طلب واحد."],
      ["أكّد هاتفك", "اكتب الاسم ورقم الهاتف، ويصلك رمز من 6 أرقام للتأكيد. لا تحتاج إلى حساب."],
      ["اكتب العنوان", "اختر المنطقة واكتب العنوان، وأضف صورة لظهر بطاقة الهوية أو صفحة الصورة في جواز السفر."],
      ["ادفع بكليك", "تظهر لك صفحة الطلب مع المبلغ واسم التحويل. تستطيع الدفع مباشرة أو لاحقاً من رابط المتابعة."],
      ["نؤكد الموعد", "نراجع الطلب ونتواصل معك لتأكيد وقت الزيارة."],
      ["الزيارة والتقرير", "يحضر المختص إلى البيت، وبعد الزيارة يُضاف التقرير إلى طلبك."],
    ],
    videoTitle: "شاهد كيف تطلب، في 25 ثانية",
    trustTitle: "قبل أن تفتح باب بيتك",
    trust: [
      "رابط المتابعة يريك أين وصل طلبك.",
      "نطلب صورة الهوية لنعرف إلى أي بيت نرسل المختص، ولا تظهر لأي زائر آخر.",
      "إذا كانت عندك ملاحظة أو شكوى عن زيارة، اتصل بنا أو راسلنا على واتساب واذكر رقم الطلب.",
    ],
    faqTitle: "أسئلة متكررة",
    faq: [
      { question: "ماذا أكتب في ملاحظة التحويل؟", answer: "رقم الطلب المكوّن من 6 أرقام، حتى نربط الدفعة بطلبك." },
      { question: "ماذا لو أردت تغيير الموعد أو إلغاء الطلب؟", answer: "تواصل معنا بأسرع وقت على الهاتف أو واتساب مع رقم الطلب." },
      { question: "متى تردّون؟", answer: "يومياً من 8 صباحاً حتى 10 مساءً." },
    ],
  },
  en: {
    title: "How Curevie works",
    metaTitle: "How Curevie works: from order to report | Curevie",
    metaDescription: "How to order a home visit from Curevie: choose the service, confirm your phone, enter the address, pay by CliQ, then the visit and the report.",
    intro: [
      "Curevie coordinates care at home. We are not a hospital or a clinic: we receive your order, arrange the right specialist and the appointment, and follow the order until you have the report.",
    ],
    stepsTitle: "The steps",
    steps: [
      ["Choose the service", "From the services page, where every service shows its price. You can put several in one order."],
      ["Confirm your phone", "Enter a name and phone number and you get a 6-digit code. You do not need an account."],
      ["Enter the address", "Choose the area, write the address, and add a photo of the back of your ID card or the passport photo page."],
      ["Pay by CliQ", "The order page shows the amount and the transfer name. You can pay right away or later from the tracking link."],
      ["We confirm the time", "We review the order and contact you to confirm the visit time."],
      ["The visit and the report", "The specialist comes to your home, and after the visit the report is added to your order."],
    ],
    videoTitle: "Watch how to order, in 25 seconds (Arabic)",
    trustTitle: "Before you open your door",
    trust: [
      "The tracking link shows you where your order is.",
      "We ask for the ID photo so we know which home we send a specialist to. No other visitor can see it.",
      "If you have a comment or complaint about a visit, call us or message us on WhatsApp with the order number.",
    ],
    faqTitle: "Common questions",
    faq: [
      { question: "What do I write in the transfer note?", answer: "The 6-digit order number, so we can match the payment to your order." },
      { question: "What if I want to change the time or cancel?", answer: "Contact us as soon as you can by phone or WhatsApp, with the order number." },
      { question: "When do you answer?", answer: "Every day from 8 AM to 10 PM." },
    ],
  },
} as const;

export function generateMetadata({ params }: HowItWorksPageProps): Metadata {
  const copy = COPY[params.locale];
  return buildPublicPageMetadata({
    locale: params.locale,
    pathname: "/how-it-works",
    title: copy.metaTitle,
    description: copy.metaDescription,
  });
}

export default function HowItWorksPage({ params }: HowItWorksPageProps) {
  const { locale } = params;
  const copy = COPY[locale];
  const isArabic = locale === "ar";

  return (
    <PageShell>
      <StructuredData data={[buildOrganizationSchema(locale), buildHowToOrderVideoSchema(locale)]} />
      <Breadcrumbs locale={locale} crumbs={[{ name: copy.title, pathname: "/how-it-works" }]} />
      <PageIntro title={copy.title} paragraphs={[...copy.intro]} />

      <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_280px]">
        <section>
          <SectionTitle>{copy.stepsTitle}</SectionTitle>
          <ol className="mt-5 space-y-4">
            {copy.steps.map(([title, text], index) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-brand-border bg-white p-5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-primary text-sm font-bold text-white"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold leading-7">{title}</h3>
                  <p className="mt-1 text-[15px] leading-7 text-brand-secondary">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <SectionTitle>{copy.videoTitle}</SectionTitle>
          <video
            controls
            playsInline
            preload="none"
            poster={HOW_TO_ORDER_VIDEO.poster}
            width={720}
            height={1280}
            className="mt-5 aspect-[9/16] w-full max-w-[280px] rounded-2xl bg-black"
          >
            <source src={HOW_TO_ORDER_VIDEO.src} type="video/mp4" />
          </video>
        </section>
      </div>

      <section className="mt-12 max-w-3xl">
        <SectionTitle>{copy.trustTitle}</SectionTitle>
        <ul className="mt-4 list-disc space-y-2 ps-5 text-[15px] leading-7 text-brand-secondary">
          {copy.trust.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <FaqSection title={copy.faqTitle} items={[...copy.faq]} />
      <LinkGrid
        title={isArabic ? "الخطوة التالية" : "Next step"}
        links={[
          { href: buildLocalizedPath(locale, "/services"), label: isArabic ? "كل الخدمات والأسعار" : "All services and prices" },
          { href: buildLocalizedPath(locale, "/coverage"), label: isArabic ? "مناطق الخدمة" : "Areas we serve" },
          { href: buildLocalizedPath(locale, "/contact"), label: isArabic ? "تواصل معنا" : "Contact us" },
        ]}
      />
      <EmergencyNote locale={locale} className="mt-10" />
    </PageShell>
  );
}
