import {
  SUPPORT_EMAIL_HREF,
  SUPPORT_INSTAGRAM_URL,
  SUPPORT_PHONE_HREF,
} from "@/lib/contact";
import {
  PUBLIC_SERVICE_CATEGORIES,
  type PublicCatalogEntry,
  type PublicServiceCategorySlug,
} from "@/lib/public-service-categories";
import {
  buildAbsoluteUrl,
  buildLocalizedPath,
  getServicePageSeo,
  SITE_NAME,
  SITE_URL,
  type SeoLocale,
} from "@/lib/seo";
import type { HealthArticle } from "@/lib/server/health-library";

/*
 * Everything in this file is shown to patients. Rules for editing it:
 * - Facts only: what the service is, how ordering works, what it costs. No medical advice, no outcomes,
 *   no licences or accreditations, no statistics (they need the owner's or a clinician's approval first).
 * - Prices are never written here; pages print them from the live catalog.
 */

export type FaqItem = {
  question: string;
  answer: string;
};

export type HomeSeoContent = {
  eyebrow: string;
  title: string;
  paragraphs: string[];
  faqTitle: string;
  faqIntro: string;
  faqItems: FaqItem[];
};

export type ServicesHubContent = {
  eyebrow: string;
  title: string;
  intro: string;
  summary: string;
  faqTitle: string;
  faqItems: FaqItem[];
};

export type ServiceCategorySeoContent = {
  shortName: string;
  introTitle: string;
  paragraphs: string[];
  faqTitle: string;
  faqItems: FaqItem[];
  relatedSlugs: PublicServiceCategorySlug[];
};

const HOME_CONTENT: Record<SeoLocale, HomeSeoContent> = {
  en: {
    eyebrow: "In short",
    title: "What Curevie is",
    paragraphs: [
      "Curevie is a Jordanian platform for healthcare at home. You choose the service you need on the site, and our team coordinates the doctor, nurse or technician who comes to you, the appointment and the report.",
      "We serve homes in Amman and Zarqa. Services include doctor visits, home nursing, lab tests with sample collection at home, X-ray, ultrasound and ECG, and longer care programs. Every service shows its price before you order.",
    ],
    faqTitle: "Common questions",
    faqIntro: "Short answers about how we work.",
    faqItems: [
      {
        question: "Is Curevie a hospital or a clinic?",
        answer:
          "No. Curevie coordinates home visits: we receive your order and arrange the specialist, the appointment and the report. In an emergency, call 911 or go to the nearest hospital.",
      },
      {
        question: "Where do you serve?",
        answer: "In Amman and Zarqa. Other governorates will be added later.",
      },
      {
        question: "Do I need an account to order?",
        answer:
          "No. You can order with your name and phone number, and follow the order from a private link. An account keeps your orders and reports in one place.",
      },
    ],
  },
  ar: {
    eyebrow: "باختصار",
    title: "ما هي كيورفي؟",
    paragraphs: [
      "كيورفي منصة أردنية للرعاية الصحية في البيت. تختار الخدمة التي تحتاجها من الموقع، وفريقنا ينسّق الطبيب أو الممرض أو الفني الذي يأتي إليك، والموعد، والتقرير.",
      "نخدم البيوت في عمّان والزرقاء. من خدماتنا زيارة الطبيب، والتمريض المنزلي، والتحاليل مع سحب العينة من البيت، والأشعة والألتراساوند وتخطيط القلب، وبرامج رعاية أطول. سعر كل خدمة ظاهر قبل أن تطلب.",
    ],
    faqTitle: "أسئلة متكررة",
    faqIntro: "إجابات قصيرة عن طريقة عملنا.",
    faqItems: [
      {
        question: "هل كيورفي مستشفى أو عيادة؟",
        answer:
          "لا. كيورفي تنسّق الزيارات المنزلية: نستقبل طلبك ونرتّب المختص والموعد والتقرير. في الحالات الطارئة اتصل على 911 أو توجّه إلى أقرب مستشفى.",
      },
      {
        question: "أين تقدمون الخدمة؟",
        answer: "في عمّان والزرقاء حالياً، وباقي المحافظات لاحقاً.",
      },
      {
        question: "هل أحتاج إلى حساب حتى أطلب؟",
        answer:
          "لا. يمكنك الطلب باسمك ورقم هاتفك ومتابعة الطلب من رابط خاص بك. الحساب يفيدك في حفظ طلباتك وتقاريرك في مكان واحد.",
      },
    ],
  },
};

const SERVICES_HUB_CONTENT: Record<SeoLocale, ServicesHubContent> = {
  en: {
    eyebrow: "All services",
    title: "Healthcare services at home, with their prices",
    intro:
      "Choose the kind of care you need. Each page lists its services with their prices, and you can order from the same page.",
    summary: "Available in Amman and Zarqa.",
    faqTitle: "Before you order",
    faqItems: [
      {
        question: "Is the price on the site the price I pay?",
        answer:
          "Yes, the total is shown before you send the order. Single lab tests add one home-collection fee per order; lab packages already include it.",
      },
      {
        question: "How do I pay?",
        answer: "By CliQ transfer, after the order is placed. The order page shows the amount and the transfer name.",
      },
      {
        question: "What will you ask me for?",
        answer:
          "Your name and phone number, the address, and one photo of the back of your ID card (or the passport photo page). We check them before sending anyone to a home.",
      },
      {
        question: "What if it is an emergency?",
        answer: "Do not wait for a home visit. Call 911 or go to the nearest hospital.",
      },
    ],
  },
  ar: {
    eyebrow: "كل الخدمات",
    title: "خدمات الرعاية الصحية في البيت وأسعارها",
    intro: "اختر نوع الرعاية التي تحتاجها. في كل صفحة تجد الخدمات وأسعارها، وتطلب من الصفحة نفسها.",
    summary: "الخدمة متوفرة في عمّان والزرقاء.",
    faqTitle: "قبل أن تطلب",
    faqItems: [
      {
        question: "هل السعر الظاهر على الموقع هو ما أدفعه؟",
        answer:
          "نعم، يظهر لك الإجمالي قبل إرسال الطلب. الفحوصات المفردة يضاف إليها رسم واحد لسحب العينة من البيت لكل طلب، وباقات التحاليل سعرها يشمله.",
      },
      {
        question: "كيف أدفع؟",
        answer: "بتحويل كليك بعد إرسال الطلب. صفحة الطلب تعرض المبلغ واسم التحويل.",
      },
      {
        question: "ماذا ستطلبون مني؟",
        answer:
          "الاسم ورقم الهاتف، والعنوان، وصورة واحدة لظهر بطاقة الهوية (أو صفحة الصورة في جواز السفر). نتأكد منها قبل إرسال أي زيارة.",
      },
      {
        question: "ماذا لو كانت الحالة طارئة؟",
        answer: "لا تنتظر زيارة منزلية. اتصل على 911 أو توجّه إلى أقرب مستشفى.",
      },
    ],
  },
};

const SERVICE_CONTENT: Record<
  PublicServiceCategorySlug,
  Record<SeoLocale, ServiceCategorySeoContent>
> = {
  "medical-visits": {
    en: {
      shortName: "Doctor home visits",
      introTitle: "A doctor at your home",
      paragraphs: [
        "Choose this when you want a doctor to see the patient at home: an examination visit, a visit by a doctor and a nurse together, or an assessment for an older adult. There is also an online consultation when you want to talk to a doctor first.",
        "After you order, we contact you to confirm the appointment. The visit report is saved with your order so you can go back to it.",
      ],
      faqTitle: "Questions about doctor visits",
      faqItems: [
        {
          question: "What should I have ready for the visit?",
          answer: "The patient's current medicines, and any recent reports, lab results or scans.",
        },
        {
          question: "What is the difference between a doctor visit and a comprehensive visit?",
          answer: "The doctor visit is one doctor. The comprehensive visit is a doctor and a nurse in the same visit.",
        },
        {
          question: "Can I order the visit for my parents?",
          answer: "Yes. Enter the patient's name and address, and a phone number we can reach you on.",
        },
      ],
      relatedSlugs: ["home-nursing", "lab-diagnostics", "imaging"],
    },
    ar: {
      shortName: "زيارات الطبيب المنزلية",
      introTitle: "طبيب في بيتك",
      paragraphs: [
        "اختر هذا القسم عندما تريد أن يرى الطبيب المريض في البيت: زيارة فحص، أو زيارة طبيب وممرض معاً، أو تقييم لكبار السن. وتوجد أيضاً استشارة عن بُعد إذا أردت أن تتحدث مع طبيب أولاً.",
        "بعد الطلب نتواصل معك لتأكيد الموعد. وتقرير الزيارة يُحفظ مع طلبك لترجع إليه.",
      ],
      faqTitle: "أسئلة عن زيارة الطبيب",
      faqItems: [
        {
          question: "ماذا أجهّز قبل الزيارة؟",
          answer: "أدوية المريض الحالية، وأي تقارير أو تحاليل أو صور أشعة حديثة.",
        },
        {
          question: "ما الفرق بين زيارة الطبيب والزيارة الشاملة؟",
          answer: "زيارة الطبيب يحضر فيها طبيب واحد. الزيارة الشاملة يحضر فيها طبيب وممرض في الزيارة نفسها.",
        },
        {
          question: "هل أقدر أطلب الزيارة لوالدي أو والدتي؟",
          answer: "نعم. اكتب اسم المريض وعنوانه، ورقم هاتف نستطيع التواصل معك عليه.",
        },
      ],
      relatedSlugs: ["home-nursing", "lab-diagnostics", "imaging"],
    },
  },
  "home-nursing": {
    en: {
      shortName: "Home nursing",
      introTitle: "Nursing care at home",
      paragraphs: [
        "A nurse comes for one task, such as a dressing change, an injection, a cannula or a urinary catheter, or stays for an 8 or 12 hour shift with a patient after surgery or an older adult.",
        "For injections and medicines, the nurse follows the doctor's prescription, so please have it ready.",
      ],
      faqTitle: "Questions about home nursing",
      faqItems: [
        {
          question: "Do I need a prescription for an injection?",
          answer: "Yes. The nurse gives injections and medicines according to the doctor's prescription.",
        },
        {
          question: "What is the difference between the 8 hour and 12 hour services?",
          answer: "The length of the nurse's stay with the patient. The price of each is shown on the page.",
        },
        {
          question: "Can I order care for a full month?",
          answer: "Yes. Care programs include elderly care for 30 days, 8 or 12 hours a day.",
        },
      ],
      relatedSlugs: ["care-programs", "medical-visits", "lab-diagnostics"],
    },
    ar: {
      shortName: "التمريض المنزلي",
      introTitle: "رعاية تمريضية في البيت",
      paragraphs: [
        "يأتي الممرض لمهمة واحدة مثل تغيير ضماد أو حقنة أو كانيولا أو قسطرة بولية، أو يبقى مناوبة من 8 أو 12 ساعة مع مريض بعد عملية أو مع كبير في السن.",
        "في الحقن والأدوية يلتزم الممرض بوصفة الطبيب، لذلك جهّزها قبل الزيارة.",
      ],
      faqTitle: "أسئلة عن التمريض المنزلي",
      faqItems: [
        {
          question: "هل أحتاج إلى وصفة طبية للحقنة؟",
          answer: "نعم. يعطي الممرض الحقن والأدوية حسب وصفة الطبيب.",
        },
        {
          question: "ما الفرق بين خدمة 8 ساعات و12 ساعة؟",
          answer: "مدة بقاء الممرض مع المريض. وسعر كل واحدة ظاهر في الصفحة.",
        },
        {
          question: "هل يمكن طلب رعاية لشهر كامل؟",
          answer: "نعم. برامج الرعاية فيها رعاية كبار السن لمدة 30 يوماً، 8 أو 12 ساعة يومياً.",
        },
      ],
      relatedSlugs: ["care-programs", "medical-visits", "lab-diagnostics"],
    },
  },
  "physical-therapy": {
    en: {
      shortName: "Physical therapy at home",
      introTitle: "Physical therapy sessions at home",
      paragraphs: [
        "These sessions are planned for people who want to work on movement, balance or recovery after surgery without travelling to a centre.",
        "The service is not open for orders yet. The page lists what we are preparing.",
      ],
      faqTitle: "Questions about physical therapy",
      faqItems: [
        {
          question: "Can I order physical therapy now?",
          answer: "Not yet. When it opens, the order button on this page will start working.",
        },
      ],
      relatedSlugs: ["home-nursing", "medical-visits", "care-programs"],
    },
    ar: {
      shortName: "العلاج الطبيعي المنزلي",
      introTitle: "جلسات علاج طبيعي في البيت",
      paragraphs: [
        "هذه الجلسات لمن يريد العمل على الحركة أو التوازن أو التعافي بعد عملية دون الذهاب إلى مركز.",
        "الخدمة غير متاحة للطلب بعد، والصفحة تعرض ما نحضّر له.",
      ],
      faqTitle: "أسئلة عن العلاج الطبيعي",
      faqItems: [
        {
          question: "هل أقدر أطلب العلاج الطبيعي الآن؟",
          answer: "ليس بعد. عندما تبدأ الخدمة سيعمل زر الطلب في هذه الصفحة.",
        },
      ],
      relatedSlugs: ["home-nursing", "medical-visits", "care-programs"],
    },
  },
  "occupational-therapy": {
    en: {
      shortName: "Occupational therapy at home",
      introTitle: "Help with daily activities at home",
      paragraphs: [
        "Occupational therapy works on everyday tasks such as dressing, eating and moving safely around the house, for adults and children.",
        "The service is not open for orders yet. The page lists what we are preparing.",
      ],
      faqTitle: "Questions about occupational therapy",
      faqItems: [
        {
          question: "Can I order occupational therapy now?",
          answer: "Not yet. When it opens, the order button on this page will start working.",
        },
      ],
      relatedSlugs: ["home-nursing", "medical-visits", "care-programs"],
    },
    ar: {
      shortName: "العلاج الوظيفي المنزلي",
      introTitle: "مساعدة في أنشطة الحياة اليومية",
      paragraphs: [
        "يعمل العلاج الوظيفي على مهام الحياة اليومية مثل اللبس والأكل والحركة الآمنة داخل البيت، للكبار والأطفال.",
        "الخدمة غير متاحة للطلب بعد، والصفحة تعرض ما نحضّر له.",
      ],
      faqTitle: "أسئلة عن العلاج الوظيفي",
      faqItems: [
        {
          question: "هل أقدر أطلب العلاج الوظيفي الآن؟",
          answer: "ليس بعد. عندما تبدأ الخدمة سيعمل زر الطلب في هذه الصفحة.",
        },
      ],
      relatedSlugs: ["home-nursing", "medical-visits", "care-programs"],
    },
  },
  imaging: {
    en: {
      shortName: "Imaging at home",
      introTitle: "X-ray, ultrasound and heart tests at home",
      paragraphs: [
        "The technician brings a portable device to the patient: X-ray for the chest, spine, bones and joints, ultrasound, Doppler, echocardiography and ECG.",
        "This helps when the patient finds it hard to move. Have the doctor's request ready so the right area is examined.",
      ],
      faqTitle: "Questions about imaging at home",
      faqItems: [
        {
          question: "What does \"per case\" mean in the price?",
          answer: "The price is for one examination of the area you choose.",
        },
        {
          question: "How do I know which exam to choose?",
          answer: "Choose the exam written in your doctor's request. If you are not sure, contact us before ordering.",
        },
        {
          question: "What should I prepare at home?",
          answer: "The doctor's request, earlier scans if you have them, and some free space around the patient.",
        },
      ],
      relatedSlugs: ["medical-visits", "lab-diagnostics", "home-nursing"],
    },
    ar: {
      shortName: "الأشعة والتصوير في البيت",
      introTitle: "أشعة وألتراساوند وفحوصات قلب في البيت",
      paragraphs: [
        "يحضر الفني جهازاً متنقلاً إلى المريض: أشعة سينية للصدر والعمود الفقري والعظام والمفاصل، وألتراساوند، ودوبلر، وإيكو، وتخطيط قلب.",
        "يفيد هذا عندما تكون حركة المريض صعبة. جهّز طلب الطبيب حتى يُصوَّر المكان الصحيح.",
      ],
      faqTitle: "أسئلة عن الأشعة في البيت",
      faqItems: [
        {
          question: "ماذا تعني «للحالة الواحدة» في السعر؟",
          answer: "السعر لفحص واحد للمنطقة التي تختارها.",
        },
        {
          question: "كيف أعرف أي فحص أختار؟",
          answer: "اختر الفحص المكتوب في طلب الطبيب. وإذا لم تكن متأكداً تواصل معنا قبل الطلب.",
        },
        {
          question: "ماذا أجهّز في البيت؟",
          answer: "طلب الطبيب، والصور السابقة إن وجدت، ومساحة فارغة حول المريض.",
        },
      ],
      relatedSlugs: ["medical-visits", "lab-diagnostics", "home-nursing"],
    },
  },
  "lab-diagnostics": {
    en: {
      shortName: "Lab tests at home",
      introTitle: "Lab tests with collection at home",
      paragraphs: [
        "Choose single tests or a ready package, and a technician comes to collect the sample at home. The results are added to your order.",
        "Tests that need fasting are marked. Single tests add one home-collection fee per order, however many tests you choose; packages already include the visit.",
      ],
      faqTitle: "Questions about lab tests at home",
      faqItems: [
        {
          question: "Do I pay the collection fee for every test?",
          answer: "No. It is added once per order, and it is not added when the order has a lab package.",
        },
        {
          question: "How do I know if I need to fast?",
          answer: "Tests and packages that need fasting carry a fasting label. Ask your doctor about your medicines.",
        },
        {
          question: "Can I order with my insurance?",
          answer: "There is an insurance request on this page. We check it with the lab, then tell you the amount to pay before you confirm.",
        },
      ],
      relatedSlugs: ["medical-visits", "home-nursing", "imaging"],
    },
    ar: {
      shortName: "التحاليل المنزلية",
      introTitle: "تحاليل مع سحب العينة من البيت",
      paragraphs: [
        "اختر فحوصات مفردة أو باقة جاهزة، ويأتي الفني لسحب العينة من بيتك. وتُضاف النتائج إلى طلبك.",
        "الفحوصات التي تحتاج صياماً عليها علامة. الفحوصات المفردة يضاف إليها رسم سحب واحد لكل طلب مهما كان عددها، والباقات سعرها يشمل الزيارة.",
      ],
      faqTitle: "أسئلة عن التحاليل المنزلية",
      faqItems: [
        {
          question: "هل أدفع رسم السحب على كل فحص؟",
          answer: "لا. يضاف مرة واحدة على الطلب، ولا يضاف إذا كان في الطلب باقة تحاليل.",
        },
        {
          question: "كيف أعرف إن كنت أحتاج إلى صيام؟",
          answer: "الفحوصات والباقات التي تحتاج صياماً عليها علامة «صيام». واسأل طبيبك عن أدويتك.",
        },
        {
          question: "هل أقدر أطلب عن طريق التأمين؟",
          answer: "يوجد في هذه الصفحة طلب خاص بالتأمين. نراجعه مع المختبر ثم نخبرك بالمبلغ المطلوب قبل أن توافق.",
        },
      ],
      relatedSlugs: ["medical-visits", "home-nursing", "imaging"],
    },
  },
  "care-programs": {
    en: {
      shortName: "Home care programs",
      introTitle: "Care over several visits",
      paragraphs: [
        "A program is a set of visits ordered once with one price: elderly care for 30 days, 8 or 12 hours a day, or 10 wound-care sessions after surgery.",
        "Here you also find the dual visit, where a doctor and a nurse come together.",
      ],
      faqTitle: "Questions about care programs",
      faqItems: [
        {
          question: "Is the price per day or for the whole program?",
          answer: "For the whole program. The number of days or sessions is written in the program's name.",
        },
        {
          question: "Can I try one visit first?",
          answer: "Yes. The home nursing page has single visits and single 8 or 12 hour shifts.",
        },
      ],
      relatedSlugs: ["home-nursing", "medical-visits", "lab-diagnostics"],
    },
    ar: {
      shortName: "برامج الرعاية المنزلية",
      introTitle: "رعاية على أكثر من زيارة",
      paragraphs: [
        "البرنامج مجموعة زيارات تطلبها مرة واحدة بسعر واحد: رعاية كبار السن لمدة 30 يوماً، 8 أو 12 ساعة يومياً، أو 10 جلسات عناية بالجروح بعد العمليات.",
        "وتجد هنا أيضاً الزيارة المزدوجة التي يحضر فيها طبيب وممرض معاً.",
      ],
      faqTitle: "أسئلة عن برامج الرعاية",
      faqItems: [
        {
          question: "هل السعر لليوم أم للبرنامج كله؟",
          answer: "للبرنامج كله. وعدد الأيام أو الجلسات مكتوب في اسم البرنامج.",
        },
        {
          question: "هل أقدر أجرّب زيارة واحدة أولاً؟",
          answer: "نعم. صفحة التمريض المنزلي فيها زيارات مفردة ومناوبات مفردة من 8 أو 12 ساعة.",
        },
      ],
      relatedSlugs: ["home-nursing", "medical-visits", "lab-diagnostics"],
    },
  },
};

export function getHomeSeoContent(locale: SeoLocale) {
  return HOME_CONTENT[locale];
}

export function getServicesHubSeoContent(locale: SeoLocale) {
  return SERVICES_HUB_CONTENT[locale];
}

export function getServiceCategorySeoContent(
  slug: PublicServiceCategorySlug,
  locale: SeoLocale,
) {
  return SERVICE_CONTENT[slug][locale];
}

/* ------------------------------------------------------------------ structured data */

/** One id for the organization on every page and in both languages, so search engines see one entity. */
const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Cities served today (owner decision R-022). Extend it when another governorate opens. */
function serviceAreas(locale: SeoLocale) {
  return (locale === "ar" ? ["عمّان", "الزرقاء"] : ["Amman", "Zarqa"]).map((name) => ({
    "@type": "City",
    name,
    containedInPlace: { "@type": "Country", name: locale === "ar" ? "الأردن" : "Jordan" },
  }));
}

/**
 * Curevie coordinates care, so it is a plain Organization. Do not change the type to a clinic, laboratory or
 * medical business unless the company holds that licence.
 */
export function buildOrganizationSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME[locale],
    alternateName: SITE_NAME[locale === "ar" ? "en" : "ar"],
    description: HOME_CONTENT[locale].paragraphs[0],
    url: `${SITE_URL}/`,
    logo: buildAbsoluteUrl("/pwa-512.png"),
    email: SUPPORT_EMAIL_HREF,
    telephone: SUPPORT_PHONE_HREF.replace("tel:", ""),
    sameAs: [SUPPORT_INSTAGRAM_URL],
    areaServed: serviceAreas(locale),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: SUPPORT_PHONE_HREF.replace("tel:", ""),
      email: SUPPORT_EMAIL_HREF,
      areaServed: "JO",
      availableLanguage: ["ar", "en"],
    },
  };
}

export function buildWebSiteSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: SITE_NAME[locale],
    alternateName: SITE_NAME[locale === "ar" ? "en" : "ar"],
    publisher: { "@id": ORGANIZATION_ID },
    inLanguage: ["ar", "en"],
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/** Only for questions that are printed on the same page. */
export function buildFaqSchema(faqItems: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function buildServicesItemListSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: PUBLIC_SERVICE_CATEGORIES.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: buildAbsoluteUrl(buildLocalizedPath(locale, `/services/${category.slug}`)),
      name: SERVICE_CONTENT[category.slug][locale].shortName,
    })),
  };
}

export function buildContactPageSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: locale === "ar" ? "تواصل مع كيورفي" : "Contact Curevie",
    url: buildAbsoluteUrl(buildLocalizedPath(locale, "/contact")),
    inLanguage: locale,
    mainEntity: { "@id": ORGANIZATION_ID },
  };
}

export function buildAboutPageSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: locale === "ar" ? "عن كيورفي" : "About Curevie",
    url: buildAbsoluteUrl(buildLocalizedPath(locale, "/about")),
    inLanguage: locale,
    mainEntity: { "@id": ORGANIZATION_ID },
  };
}

/** Price as schema.org wants it: only for items that can be ordered at that price now. */
function buildOffer(entry: PublicCatalogEntry, url: string) {
  return {
    "@type": "Offer",
    name: entry.name,
    price: Number(entry.price).toFixed(3),
    priceCurrency: "JOD",
    url,
  };
}

/**
 * A service page. Curevie arranges the visit between the patient and whoever performs it, which is what
 * schema.org calls `broker`; `provider` would claim that Curevie itself performs the care.
 */
export function buildServicePageSchema({
  locale,
  pathname,
  name,
  description,
  entries = [],
}: {
  locale: SeoLocale;
  pathname: string;
  name: string;
  description: string;
  entries?: PublicCatalogEntry[];
}) {
  const url = buildAbsoluteUrl(buildLocalizedPath(locale, pathname));
  const offers = entries
    .filter((entry) => !entry.comingSoon && entry.price !== null)
    .map((entry) => buildOffer(entry, url));

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description,
    serviceType: name,
    url,
    areaServed: serviceAreas(locale),
    broker: { "@id": ORGANIZATION_ID },
    ...(offers.length ? { offers } : {}),
  };
}

export function buildServiceSchema(
  slug: PublicServiceCategorySlug,
  locale: SeoLocale,
  entries: PublicCatalogEntry[] = [],
) {
  return buildServicePageSchema({
    locale,
    pathname: `/services/${slug}`,
    name: SERVICE_CONTENT[slug][locale].shortName,
    description: getServicePageSeo(slug, locale).description,
    entries,
  });
}

export function buildServicesHubSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: SERVICES_HUB_CONTENT[locale].title,
    url: buildAbsoluteUrl(buildLocalizedPath(locale, "/services")),
    inLanguage: locale,
    about: { "@id": ORGANIZATION_ID },
  };
}

/** The how-to-order video, shown on /how-it-works (the page search engines should open it on). */
export const HOW_TO_ORDER_VIDEO = {
  src: "/videos/how-to-order.mp4",
  poster: "/videos/how-to-order.jpg",
  uploadDate: "2026-12-30T00:00:00+03:00",
  duration: "PT25S",
} as const;

export function buildHowToOrderVideoSchema(locale: SeoLocale) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: locale === "ar" ? "كيف تطلب زيارة منزلية من كيورفي" : "How to order a home visit from Curevie",
    description:
      locale === "ar"
        ? "شرح قصير لخطوات الطلب من الموقع: اختيار الخدمة، ثم البيانات، ثم إرسال الطلب."
        : "A short walk through ordering on the site: choosing the service, entering the details and sending the order.",
    thumbnailUrl: buildAbsoluteUrl(HOW_TO_ORDER_VIDEO.poster),
    contentUrl: buildAbsoluteUrl(HOW_TO_ORDER_VIDEO.src),
    uploadDate: HOW_TO_ORDER_VIDEO.uploadDate,
    duration: HOW_TO_ORDER_VIDEO.duration,
    inLanguage: "ar",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function buildArticleSchema(article: HealthArticle, locale: SeoLocale) {
  const url = buildAbsoluteUrl(buildLocalizedPath(locale, `/health-library/${article.slug}`));
  const isArabic = locale === "ar";
  return {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "@id": url,
    url,
    name: isArabic ? article.title_ar : article.title_en,
    description: isArabic ? article.summary_ar : article.summary_en,
    inLanguage: locale,
    datePublished: article.published_at,
    dateModified: article.updated_at,
    lastReviewed: article.reviewed_at.slice(0, 10),
    author: { "@type": "Person", name: article.author_name },
    reviewedBy: { "@type": "Person", name: article.reviewer_name, jobTitle: article.reviewer_title },
    publisher: { "@id": ORGANIZATION_ID },
    citation: article.sources.map((source) => source.url),
  };
}
