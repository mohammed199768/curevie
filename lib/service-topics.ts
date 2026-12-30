import type { PublicServiceCategorySlug } from "@/lib/public-service-categories";
import type { SeoLocale } from "@/lib/seo";
import type { FaqItem } from "@/lib/seo-content";

/*
 * Pages for one need ("wound care at home", "thyroid tests"), under /services/<category>/<slug>.
 *
 * A topic is an editor's choice, not one page per catalog row: each answers a different question and lists the
 * catalog items (services or packages) that solve it. Names, prices, descriptions and the fasting flag always
 * come from the live catalog. When none of a topic's items can be ordered any more its page answers 404 and
 * leaves the sitemap by itself.
 *
 * Copy rules are the ones in lib/seo-content.ts: facts about the service only, no medical advice.
 */
export interface ServiceTopicCopy {
  bookingLabel: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  /** What the family should have ready; left out for lab topics, which share one short note. */
  prepare?: string[];
  faqItems?: FaqItem[];
}

export interface ServiceTopic {
  slug: string;
  category: PublicServiceCategorySlug;
  /** Catalog ids (services or packages), in the order they are listed. */
  itemIds: string[];
  related: string[];
  copy: Record<SeoLocale, ServiceTopicCopy>;
}

export const SERVICE_TOPICS: ServiceTopic[] = [
  /* ---------------------------------------------------------------- nursing */
  {
    slug: "wound-care",
    category: "home-nursing",
    itemIds: [
      "7b84470d-0da7-4ee5-ba4e-71897d38ec1d",
      "1a0fe8e4-2aeb-4640-8f7c-a8b9820c5407",
      "4f0f8b47-3ad7-413d-b93e-781b1fe1568d",
    ],
    related: ["diabetic-foot-care", "burn-care", "post-operative-care"],
    copy: {
      ar: {
        bookingLabel: "احجز غيار جروح",
        title: "غيار الجروح في البيت",
        metaTitle: "غيار جروح في البيت: الأسعار والحجز | كيورفي",
        metaDescription: "ممرض يأتي إلى بيتك في عمّان أو الزرقاء لتنظيف الجرح وتغيير الضماد. السعر حسب مرحلة الجرح، مع برنامج 10 جلسات بعد العمليات.",
        intro: [
          "يأتي الممرض إلى البيت لتنظيف الجرح وتغيير الضماد. السعر يختلف حسب مرحلة الجرح: مرحلة 1–2 للجروح السطحية، ومرحلة 3–4 للجروح العميقة.",
          "إذا كان الجرح بعد عملية ويحتاج إلى غيار متكرر، يوجد برنامج من 10 جلسات بسعر واحد.",
        ],
        prepare: ["تعليمات الطبيب أو تقرير الخروج من المستشفى إن وجد", "أسماء الأدوية والمراهم المستعملة حالياً", "مكان نظيف بإضاءة جيدة"],
        faqItems: [
          { question: "كيف أعرف مرحلة الجرح؟", answer: "المرحلة يحددها الطبيب أو الممرض. إذا لم تكن مكتوبة في التقرير، تواصل معنا قبل الطلب." },
          { question: "كم مرة أحتاج إلى الغيار؟", answer: "حسب خطة الطبيب. يمكنك طلب زيارة واحدة، أو برنامج 10 جلسات بعد العمليات." },
        ],
      },
      en: {
        bookingLabel: "Book wound care",
        title: "Wound care at home",
        metaTitle: "Wound dressing at home in Amman: prices | Curevie",
        metaDescription: "A nurse comes to your home in Amman or Zarqa to clean the wound and change the dressing. Prices by wound stage, plus a 10-session program after surgery.",
        intro: [
          "A nurse comes to your home to clean the wound and change the dressing. The price depends on the wound stage: stage 1–2 for shallow wounds, stage 3–4 for deep ones.",
          "If the wound follows surgery and needs repeated dressing, there is a 10-session program with one price.",
        ],
        prepare: ["The doctor's instructions or the hospital discharge report, if you have one", "The names of current medicines and ointments", "A clean, well-lit place"],
        faqItems: [
          { question: "How do I know the wound stage?", answer: "A doctor or nurse decides the stage. If it is not written in the report, contact us before ordering." },
          { question: "How many dressing changes will I need?", answer: "It depends on the doctor's plan. You can order one visit, or the 10-session program after surgery." },
        ],
      },
    },
  },
  {
    slug: "diabetic-foot-care",
    category: "home-nursing",
    itemIds: ["9cc1a996-3de9-4751-98ab-5d2f8f0c1b58", "a091ec44-ef88-44e6-bedf-5ed2b5ed36ba"],
    related: ["wound-care", "elderly-care"],
    copy: {
      ar: {
        bookingLabel: "احجز عناية بالقدم السكرية",
        title: "العناية بالقدم السكرية في البيت",
        metaTitle: "غيار القدم السكرية في البيت: الأسعار | كيورفي",
        metaDescription: "عناية تمريضية بجروح القدم السكرية في بيتك في عمّان والزرقاء، والسعر حسب درجة الجرح.",
        intro: [
          "يأتي الممرض إلى البيت لتقييم جرح القدم والعناية به. السعر حسب الدرجة: درجة 1–2، أو درجة 3–5.",
          "إذا ظهرت حرارة أو تغيّر لون القدم أو زاد الألم بسرعة، لا تنتظر الزيارة: راجع الطبيب أو الطوارئ.",
        ],
        prepare: ["آخر تقرير من الطبيب عن القدم", "قراءات السكر الأخيرة", "أسماء الأدوية الحالية"],
        faqItems: [
          { question: "كيف أعرف درجة الجرح؟", answer: "الدرجة يحددها الطبيب وتكون مكتوبة عادة في التقرير. إذا لم تعرفها تواصل معنا قبل الطلب." },
        ],
      },
      en: {
        bookingLabel: "Book diabetic foot care",
        title: "Diabetic foot care at home",
        metaTitle: "Diabetic foot care at home in Amman: prices | Curevie",
        metaDescription: "Nursing care for diabetic foot wounds at your home in Amman and Zarqa, priced by grade.",
        intro: [
          "A nurse comes to your home to assess and care for the foot wound. The price depends on the grade: grade 1–2, or grade 3–5.",
          "If there is fever, a change in the colour of the foot or quickly rising pain, do not wait for the visit: see a doctor or go to emergency.",
        ],
        prepare: ["The doctor's latest report about the foot", "Recent blood sugar readings", "The names of current medicines"],
        faqItems: [
          { question: "How do I know the grade?", answer: "A doctor decides the grade and it is usually in the report. If you do not know it, contact us before ordering." },
        ],
      },
    },
  },
  {
    slug: "injections",
    category: "home-nursing",
    itemIds: ["9d031f5d-eba8-47d1-9bfa-bf5c889b35ed"],
    related: ["iv-cannula", "elderly-care"],
    copy: {
      ar: {
        bookingLabel: "احجز زيارة لإعطاء إبرة",
        title: "إعطاء الإبر في البيت",
        metaTitle: "ممرض لإعطاء إبرة في البيت: السعر والحجز | كيورفي",
        metaDescription: "ممرض يأتي إلى بيتك في عمّان أو الزرقاء لإعطاء إبرة عضل أو تحت الجلد حسب وصفة الطبيب.",
        intro: [
          "يأتي الممرض إلى البيت لإعطاء إبرة في العضل أو تحت الجلد حسب وصفة الطبيب.",
          "إذا كان الدواء يُعطى بالوريد، اختر خدمة الكانيولا بدلاً من هذه الخدمة.",
        ],
        prepare: ["وصفة الطبيب باسم المريض", "الدواء نفسه، محفوظاً كما هو مكتوب على العلبة"],
        faqItems: [
          { question: "هل تعطون الإبرة بدون وصفة؟", answer: "لا. الممرض يلتزم بوصفة الطبيب." },
          { question: "هل ثمن الدواء ضمن السعر؟", answer: "لا، السعر لإعطاء الإبرة. جهّز الدواء قبل الزيارة." },
        ],
      },
      en: {
        bookingLabel: "Book an injection at home",
        title: "Injections at home",
        metaTitle: "Nurse for an injection at home in Amman: price | Curevie",
        metaDescription: "A nurse comes to your home in Amman or Zarqa to give an intramuscular or subcutaneous injection according to the doctor's prescription.",
        intro: [
          "A nurse comes to your home to give an injection in the muscle or under the skin, according to the doctor's prescription.",
          "If the medicine is given into a vein, choose the cannula service instead.",
        ],
        prepare: ["The doctor's prescription with the patient's name", "The medicine itself, stored as its box says"],
        faqItems: [
          { question: "Do you give injections without a prescription?", answer: "No. The nurse follows the doctor's prescription." },
          { question: "Does the price include the medicine?", answer: "No, the price is for giving the injection. Have the medicine ready before the visit." },
        ],
      },
    },
  },
  {
    slug: "iv-cannula",
    category: "home-nursing",
    itemIds: ["597c8763-66fa-4112-88cf-ef583f235d47", "e222d5aa-bc9d-4324-883f-395b7acf6219"],
    related: ["injections", "post-operative-care"],
    copy: {
      ar: {
        bookingLabel: "احجز زيارة للعلاج الوريدي",
        title: "تركيب كانيولا وإعطاء علاج وريدي في البيت",
        metaTitle: "تركيب كانيولا في البيت: الأسعار والحجز | كيورفي",
        metaDescription: "ممرض يركّب الكانيولا في بيتك في عمّان أو الزرقاء، مع إعطاء العلاج أو بدونه، حسب وصفة الطبيب.",
        intro: [
          "يوجد خياران: تركيب الكانيولا فقط بدون علاج، أو تركيبها مع إعطاء العلاج الموصوف.",
          "العلاج بالوريد يحتاج إلى وصفة طبيب باسم المريض.",
        ],
        prepare: ["وصفة الطبيب مع الجرعة وطريقة الإعطاء", "الدواء أو المحلول الموصوف", "معلومات عن أي حساسية سابقة من الأدوية"],
        faqItems: [
          { question: "أي خيار أختار؟", answer: "إذا كان الممرض سيعطي العلاج أيضاً، اختر الكانيولا مع إعطاء العلاج. وإذا كان المطلوب التركيب فقط، اختر الخيار الآخر." },
        ],
      },
      en: {
        bookingLabel: "Book an IV therapy visit",
        title: "IV cannula and medication at home",
        metaTitle: "IV cannula at home in Amman: prices | Curevie",
        metaDescription: "A nurse places a cannula at your home in Amman or Zarqa, with or without giving the medication, according to the doctor's prescription.",
        intro: [
          "There are two options: placing the cannula only, or placing it and giving the prescribed medication.",
          "Medication into a vein needs a doctor's prescription with the patient's name.",
        ],
        prepare: ["The prescription with the dose and how to give it", "The prescribed medicine or solution", "Any known allergy to medicines"],
        faqItems: [
          { question: "Which option do I choose?", answer: "If the nurse will also give the medication, choose the cannula with medication. If only the cannula is needed, choose the other one." },
        ],
      },
    },
  },
  {
    slug: "urinary-catheter",
    category: "home-nursing",
    itemIds: ["a5d0f5a5-9e9f-4972-bf81-1c3994068155", "433d6f84-a3fa-47aa-ab9f-32c9903d23a7"],
    related: ["elderly-care", "patient-companion"],
    copy: {
      ar: {
        bookingLabel: "احجز زيارة للعناية بالقسطرة",
        title: "تركيب وتغيير القسطرة البولية في البيت",
        metaTitle: "تركيب قسطرة بولية في البيت: الأسعار | كيورفي",
        metaDescription: "تركيب أو تبديل القسطرة البولية في بيت المريض في عمّان والزرقاء، بزيارة ممرض خبير أو طبيب مسالك بولية.",
        intro: [
          "يمكنك طلب ممرض خبير لتركيب القسطرة أو تبديلها، أو طلب زيارة طبيب مسالك بولية تشمل التركيب.",
          "زيارة الطبيب مناسبة عندما يطلبها الطبيب المعالج أو عندما تحتاج الحالة إلى تقييم.",
        ],
        prepare: ["نوع القسطرة الحالية وتاريخ آخر تبديل إن وجد", "تعليمات الطبيب", "أسماء الأدوية الحالية، خصوصاً مميعات الدم"],
        faqItems: [
          { question: "ما الفرق بين الخيارين؟", answer: "الأول يحضر فيه ممرض للتركيب أو التبديل، والثاني يحضر فيه طبيب مسالك بولية يقيّم الحالة ويركّب القسطرة." },
        ],
      },
      en: {
        bookingLabel: "Book catheter care",
        title: "Urinary catheter at home",
        metaTitle: "Urinary catheter at home in Amman: prices | Curevie",
        metaDescription: "Urinary catheter insertion or replacement at the patient's home in Amman and Zarqa, by an expert nurse or a urologist.",
        intro: [
          "You can order an expert nurse to place or replace the catheter, or a urologist visit that includes placing it.",
          "The urologist visit fits when the treating doctor asks for it or when the case needs an assessment.",
        ],
        prepare: ["The current catheter type and the date it was last changed, if there is one", "The doctor's instructions", "Current medicines, especially blood thinners"],
        faqItems: [
          { question: "What is the difference between the two?", answer: "In the first a nurse places or replaces the catheter. In the second a urologist assesses the patient and places it." },
        ],
      },
    },
  },
  {
    slug: "post-operative-care",
    category: "home-nursing",
    itemIds: [
      "a4608688-9728-4591-a3db-7dc0501c93cb",
      "687d7005-9ba7-4119-8af4-4114f5750563",
      "4f0f8b47-3ad7-413d-b93e-781b1fe1568d",
    ],
    related: ["wound-care", "patient-companion", "iv-cannula"],
    copy: {
      ar: {
        bookingLabel: "اطلب رعاية بعد العملية",
        title: "رعاية المريض في البيت بعد العملية",
        metaTitle: "رعاية بعد العمليات في البيت: الأسعار | كيورفي",
        metaDescription: "ممرض يبقى مع المريض 8 أو 12 ساعة بعد الخروج من المستشفى، أو برنامج 10 جلسات للعناية بالجرح، في عمّان والزرقاء.",
        intro: [
          "بعد الخروج من المستشفى يبقى الممرض مع المريض 8 أو 12 ساعة، يتابع الجرح والعلامات الحيوية وتعليمات الطبيب.",
          "إذا كان المطلوب غيار الجرح فقط، برنامج 10 جلسات قد يكفي بدل مناوبة كاملة.",
        ],
        prepare: ["تقرير الخروج من المستشفى", "الوصفة وجدول الأدوية", "رقم هاتف الطبيب المعالج"],
        faqItems: [
          { question: "هل أقدر أطلب أكثر من يوم؟", answer: "كل مناوبة طلب مستقل. إذا احتجت إلى عدة أيام متتالية تواصل معنا لننسّقها معك." },
        ],
      },
      en: {
        bookingLabel: "Book post-operative care",
        title: "Care at home after surgery",
        metaTitle: "Post-surgery care at home in Amman: prices | Curevie",
        metaDescription: "A nurse stays with the patient for 8 or 12 hours after leaving hospital, or a 10-session wound program, in Amman and Zarqa.",
        intro: [
          "After leaving hospital, a nurse stays with the patient for 8 or 12 hours and follows the wound, vital signs and the doctor's instructions.",
          "If only the dressing is needed, the 10-session program may be enough instead of a full shift.",
        ],
        prepare: ["The hospital discharge report", "The prescription and medicine schedule", "The treating doctor's phone number"],
        faqItems: [
          { question: "Can I order more than one day?", answer: "Each shift is a separate order. For several days in a row, contact us and we will arrange them with you." },
        ],
      },
    },
  },
  {
    slug: "elderly-care",
    category: "home-nursing",
    itemIds: [
      "c016ec3f-1ec2-4fab-a8d2-021b5ec087b6",
      "31b33a88-22e1-4083-9169-358ff84d68aa",
      "53b5363a-e7a0-4fff-8e1d-463a356879b9",
      "0e16181a-8d4b-437e-85ce-7ce75365f483",
    ],
    related: ["patient-companion", "elderly-medical-assessment", "urinary-catheter"],
    copy: {
      ar: {
        bookingLabel: "اطلب رعاية لكبار السن",
        title: "رعاية كبار السن في البيت",
        metaTitle: "رعاية كبار السن في البيت: أسعار اليوم والشهر | كيورفي",
        metaDescription: "رعاية تمريضية لكبار السن في عمّان والزرقاء: مناوبة 8 أو 12 ساعة، أو برنامج 30 يوماً، والأسعار ظاهرة.",
        intro: [
          "ممرض يبقى مع والدك أو والدتك 8 أو 12 ساعة، ويراعي حالتهم الصحية واحتياجاتهم اليومية.",
          "يمكنك البدء بمناوبة واحدة، أو طلب برنامج 30 يوماً بسعر واحد للشهر.",
        ],
        prepare: ["قائمة الأدوية ومواعيدها", "التقارير الطبية المهمة", "رقم شخص من العائلة للتواصل"],
        faqItems: [
          { question: "أنا خارج الأردن، هل أقدر أطلب لأهلي؟", answer: "نعم. اكتب اسم المريض وعنوانه في الطلب، وتابع حالته من رابط المتابعة. وتواصل معنا على واتساب قبل الطلب لنتفق على التفاصيل." },
          { question: "ما الفرق بين التمريض والمرافقة؟", answer: "التمريض للحالات التي تحتاج إلى متابعة صحية. المرافقة لمن يحتاج إلى شخص بجانبه يساعده." },
        ],
      },
      en: {
        bookingLabel: "Book elderly care",
        title: "Elderly care at home",
        metaTitle: "Elderly care at home in Amman: daily and monthly prices | Curevie",
        metaDescription: "Nursing for older adults in Amman and Zarqa: an 8 or 12 hour shift, or a 30-day program, with prices shown.",
        intro: [
          "A nurse stays with your parent for 8 or 12 hours and looks after their health needs and daily needs.",
          "You can start with one shift, or order the 30-day program with one price for the month.",
        ],
        prepare: ["The list of medicines and their times", "Important medical reports", "A family member's phone number"],
        faqItems: [
          { question: "I live outside Jordan. Can I order for my parents?", answer: "Yes. Enter the patient's name and address in the order and follow it from the tracking link. Message us on WhatsApp first so we can agree the details." },
          { question: "What is the difference between nursing and a companion?", answer: "Nursing is for people who need health follow-up. A companion is for someone who needs a person beside them to help." },
        ],
      },
    },
  },
  {
    slug: "patient-companion",
    category: "home-nursing",
    itemIds: [
      "fd136c14-f5b0-4703-ba65-819e3f30c68f",
      "bd87aa36-cc26-429a-afb8-e8a411ebb302",
      "b081ecf1-eac2-4a60-beca-8fcc492f06bc",
      "45da4c76-6411-49f0-8a2f-06d614760651",
    ],
    related: ["elderly-care", "post-operative-care"],
    copy: {
      ar: {
        bookingLabel: "اطلب مرافق مريض",
        title: "مرافق مريض في البيت أو المستشفى",
        metaTitle: "مرافق مريض في عمّان: أسعار 8 و12 ساعة | كيورفي",
        metaDescription: "مرافق يبقى مع المريض 8 أو 12 ساعة في البيت أو في المستشفى، في عمّان والزرقاء.",
        intro: [
          "عندما لا يستطيع أحد من العائلة البقاء مع المريض، يبقى المرافق معه 8 أو 12 ساعة، في البيت أو أثناء الإقامة أو المراجعات في المستشفى.",
          "إذا كان المريض يحتاج إلى إبر أو غيار جروح أو متابعة علامات حيوية، اختر التمريض بدلاً من المرافقة.",
        ],
        prepare: ["اسم المستشفى ورقم الغرفة إذا كانت المرافقة هناك", "احتياجات المريض اليومية", "رقم شخص من العائلة للتواصل"],
      },
      en: {
        bookingLabel: "Request a patient companion",
        title: "Patient companion at home or in hospital",
        metaTitle: "Patient companion in Amman: 8 and 12 hour prices | Curevie",
        metaDescription: "A companion who stays with the patient for 8 or 12 hours, at home or in hospital, in Amman and Zarqa.",
        intro: [
          "When nobody from the family can stay, a companion stays with the patient for 8 or 12 hours, at home or during a hospital stay or visit.",
          "If the patient needs injections, dressing changes or vital-sign follow-up, choose nursing instead.",
        ],
        prepare: ["The hospital's name and room number, if the companion goes there", "The patient's daily needs", "A family member's phone number"],
      },
    },
  },
  {
    slug: "burn-care",
    category: "home-nursing",
    itemIds: ["5524c084-64d3-40ce-818d-227b1552d10f"],
    related: ["wound-care", "post-operative-care"],
    copy: {
      ar: {
        bookingLabel: "احجز غيار حروق",
        title: "غيار الحروق في البيت",
        metaTitle: "غيار حروق في البيت: السعر والحجز | كيورفي",
        metaDescription: "ممرض يأتي إلى بيتك في عمّان أو الزرقاء لغيار الحرق ومتابعة التئامه حسب توجيهات الطبيب.",
        intro: [
          "بعد أن يرى الطبيب الحرق ويحدد العلاج، يأتي الممرض إلى البيت للغيار ومتابعة الالتئام.",
          "الحرق الجديد أو الواسع أو الذي في الوجه يحتاج إلى الطوارئ مباشرة، لا إلى زيارة منزلية.",
        ],
        prepare: ["تعليمات الطبيب للعناية بالحرق", "المراهم أو الضمادات الموصوفة"],
      },
      en: {
        bookingLabel: "Book a burn dressing change",
        title: "Burn dressing at home",
        metaTitle: "Burn dressing at home in Amman: price | Curevie",
        metaDescription: "A nurse comes to your home in Amman or Zarqa to dress the burn and follow its healing under the doctor's guidance.",
        intro: [
          "After a doctor has seen the burn and decided the treatment, a nurse comes to change the dressing and follow the healing.",
          "A new burn, a large one or one on the face needs emergency care right away, not a home visit.",
        ],
        prepare: ["The doctor's instructions for the burn", "The prescribed ointments or dressings"],
      },
    },
  },

  /* ---------------------------------------------------------------- doctor */
  {
    slug: "doctor-home-visit",
    category: "medical-visits",
    itemIds: [
      "964b8ccf-0d0f-450f-8dfa-20822a5b664f",
      "6e67e817-7082-4d11-a484-f0400372c95d",
      "3e81b7da-b6fb-43c4-be0d-a6ca40f32b0d",
    ],
    related: ["elderly-medical-assessment", "ecg", "injections"],
    copy: {
      ar: {
        bookingLabel: "احجز زيارة طبيب منزلية",
        title: "دكتور منزلي في عمّان والزرقاء",
        metaTitle: "دكتور منزلي في عمّان: السعر والحجز | كيورفي",
        metaDescription: "اطلب زيارة طبيب إلى البيت في عمّان أو الزرقاء: طبيب وحده أو طبيب مع ممرض، والسعر ظاهر قبل الطلب.",
        intro: [
          "يأتي الطبيب إلى البيت، يفحص المريض، ويضع خطة العلاج والمتابعة. ويمكنك طلب طبيب مع ممرض في الزيارة نفسها.",
          "وإذا لم تكن متأكداً أنك تحتاج إلى زيارة، ابدأ باستشارة عن بُعد.",
        ],
        prepare: ["أدوية المريض الحالية", "التقارير والتحاليل وصور الأشعة الحديثة", "متى بدأت المشكلة وكيف تغيّرت"],
        faqItems: [
          { question: "هل الزيارة المنزلية بديل عن الطوارئ؟", answer: "لا. ألم الصدر، أو صعوبة التنفس، أو فقدان الوعي، أو النزيف الشديد تحتاج إلى الاتصال على 911 فوراً." },
          { question: "متى أختار الطبيب مع الممرض؟", answer: "عندما تتوقع أن المريض يحتاج إلى عمل تمريضي في الزيارة نفسها، مثل غيار أو إبرة." },
        ],
      },
      en: {
        bookingLabel: "Book a doctor home visit",
        title: "Doctor home visit in Amman and Zarqa",
        metaTitle: "Doctor home visit in Amman: price and booking | Curevie",
        metaDescription: "Order a doctor to your home in Amman or Zarqa: a doctor alone or with a nurse, with the price shown before you order.",
        intro: [
          "The doctor comes to your home, examines the patient and sets a treatment and follow-up plan. You can also order a doctor and a nurse in the same visit.",
          "If you are not sure you need a visit, start with an online consultation.",
        ],
        prepare: ["The patient's current medicines", "Recent reports, lab results and scans", "When the problem started and how it changed"],
        faqItems: [
          { question: "Does a home visit replace the emergency room?", answer: "No. Chest pain, trouble breathing, loss of consciousness or heavy bleeding need a call to 911 right away." },
          { question: "When should I choose a doctor with a nurse?", answer: "When the patient is likely to need nursing work in the same visit, such as a dressing or an injection." },
        ],
      },
    },
  },
  {
    slug: "elderly-medical-assessment",
    category: "medical-visits",
    itemIds: ["bd2c4a10-8eba-4edf-ae61-01a7038c1f01"],
    related: ["elderly-care", "doctor-home-visit", "patient-companion"],
    copy: {
      ar: {
        bookingLabel: "احجز تقييماً طبياً لكبار السن",
        title: "تقييم طبي لكبار السن في البيت",
        metaTitle: "تقييم طبي لكبار السن في البيت: السعر | كيورفي",
        metaDescription: "زيارة طبيب لكبير السن في البيت في عمّان والزرقاء، تراعي الأدوية والحركة والاحتياجات اليومية.",
        intro: [
          "زيارة طبية لكبير السن في بيته، يراجع فيها الطبيب الأدوية والحركة والاحتياجات اليومية.",
          "تفيد قبل ترتيب رعاية يومية، أو بعد الخروج من المستشفى، أو عندما تكثر الأدوية.",
        ],
        prepare: ["كل علب الأدوية التي يأخذها، وليس القائمة فقط", "التقارير السابقة", "وجود شخص من العائلة يعرف حالته"],
      },
      en: {
        bookingLabel: "Book a medical assessment for an older adult",
        title: "Medical assessment for older adults at home",
        metaTitle: "Elderly medical assessment at home: price | Curevie",
        metaDescription: "A doctor's visit to an older adult at home in Amman and Zarqa, covering medicines, movement and daily needs.",
        intro: [
          "A doctor visits the older adult at home and goes over medicines, movement and daily needs.",
          "It helps before arranging daily care, after leaving hospital, or when there are many medicines.",
        ],
        prepare: ["All the medicine boxes they use, not only a list", "Earlier reports", "A family member who knows their condition"],
      },
    },
  },

  /* ---------------------------------------------------------------- imaging */
  {
    slug: "x-ray",
    category: "imaging",
    itemIds: [
      "ac9f7f48-2c5e-459e-950b-3b4cf806abba",
      "f3b4128a-d2ab-4262-8cd7-2574e995a496",
      "a202faf4-1d40-4dc3-af8c-c8a7ed7dbf59",
      "2ae11b88-a247-4b25-8f99-795ad08c1ce9",
      "7021c490-4530-40d9-968b-55b05b2766ae",
      "d23594a1-d56b-45cb-b6ea-e979b6da386c",
      "43ba6307-12f0-4b73-90a3-bac621675d7f",
      "4331cf43-17c9-4cad-8584-756a7da501e2",
      "e50de444-126f-44ec-b11e-591894af9b67",
    ],
    related: ["ultrasound", "doctor-home-visit"],
    copy: {
      ar: {
        bookingLabel: "احجز أشعة سينية",
        title: "أشعة سينية في البيت",
        metaTitle: "أشعة منزلية متنقلة في عمّان: الأسعار | كيورفي",
        metaDescription: "أشعة سينية متنقلة في البيت: الصدر والعمود الفقري والعظام والمفاصل، في عمّان والزرقاء، مع سعر كل فحص.",
        intro: [
          "يحضر الفني جهاز أشعة متنقلاً إلى المريض الذي تصعب حركته. اختر المنطقة المكتوبة في طلب الطبيب.",
          "وضعية واحدة تعني صورة من زاوية واحدة، ووضعيتان تعني صورتين من زاويتين للمنطقة نفسها.",
        ],
        prepare: ["طلب الطبيب المكتوب", "الصور السابقة للمنطقة نفسها", "مساحة للجهاز بجانب السرير وكهرباء قريبة"],
        faqItems: [
          { question: "المريضة حامل، هل أطلب الأشعة؟", answer: "أخبر الطبيب قبل الطلب واذكر ذلك لنا. القرار للطبيب." },
        ],
      },
      en: {
        bookingLabel: "Book an X-ray",
        title: "X-ray at home",
        metaTitle: "Portable X-ray at home in Amman: prices | Curevie",
        metaDescription: "Portable X-ray at home: chest, spine, bones and joints, in Amman and Zarqa, with the price of each exam.",
        intro: [
          "The technician brings a portable X-ray device to a patient who finds it hard to move. Choose the area written in the doctor's request.",
          "One view is a picture from one angle; two views are two pictures of the same area from two angles.",
        ],
        prepare: ["The doctor's written request", "Earlier images of the same area", "Space beside the bed and a power socket nearby"],
        faqItems: [
          { question: "The patient is pregnant. Should I order an X-ray?", answer: "Tell the doctor before ordering and mention it to us. The decision is the doctor's." },
        ],
      },
    },
  },
  {
    slug: "ultrasound",
    category: "imaging",
    itemIds: ["5b4d4aef-c9a1-4025-8ff8-4be6f5aee561"],
    related: ["doppler", "x-ray"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص سونار",
        title: "ألتراساوند (سونار) في البيت",
        metaTitle: "سونار في البيت في عمّان: السعر والحجز | كيورفي",
        metaDescription: "فحص ألتراساوند في البيت للبطن أو الحوض أو الغدة الدرقية أو الجهاز البولي أو الرقبة، في عمّان والزرقاء.",
        intro: [
          "فحص بالموجات فوق الصوتية في البيت لمنطقة واحدة تختارها: البطن، أو الحوض، أو الغدة الدرقية، أو الجهاز البولي، أو الرقبة.",
          "السعر لمنطقة واحدة. إذا طلب الطبيب أكثر من منطقة تواصل معنا قبل الطلب.",
        ],
        prepare: ["طلب الطبيب المكتوب", "الصور والتقارير السابقة"],
        faqItems: [
          { question: "هل أحتاج إلى صيام أو شرب ماء قبل الفحص؟", answer: "يختلف ذلك حسب المنطقة. نخبرك بالتعليمات عند تأكيد الموعد، واتبع ما قاله طبيبك." },
        ],
      },
      en: {
        bookingLabel: "Book an ultrasound",
        title: "Ultrasound at home",
        metaTitle: "Ultrasound at home in Amman: price | Curevie",
        metaDescription: "Ultrasound at home for the abdomen, pelvis, thyroid, urinary system or neck, in Amman and Zarqa.",
        intro: [
          "An ultrasound at home for one area you choose: abdomen, pelvis, thyroid, urinary system or neck.",
          "The price is for one area. If the doctor asked for more than one, contact us before ordering.",
        ],
        prepare: ["The doctor's written request", "Earlier images and reports"],
        faqItems: [
          { question: "Do I need to fast or drink water before it?", answer: "It depends on the area. We tell you when we confirm the appointment; follow what your doctor said." },
        ],
      },
    },
  },
  {
    slug: "doppler",
    category: "imaging",
    itemIds: ["ceec52a5-1f63-4739-80d5-65c87aae9680", "52acd08a-ad22-4fb0-8fb0-aabe807c31e5"],
    related: ["ultrasound", "echocardiogram"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص دوبلر",
        title: "فحص دوبلر في البيت",
        metaTitle: "فحص دوبلر في البيت: سعر جهة أو جهتين | كيورفي",
        metaDescription: "فحص دوبلر للأوعية الدموية في البيت في عمّان والزرقاء، لجهة واحدة أو للجهتين.",
        intro: [
          "الدوبلر نوع من الألتراساوند يبيّن حركة الدم في الأوعية. يمكن طلبه لجهة واحدة أو للجهتين.",
          "اختر ما هو مكتوب في طلب الطبيب.",
        ],
        prepare: ["طلب الطبيب وفيه الجهة المطلوبة", "التقارير السابقة إن وجدت"],
      },
      en: {
        bookingLabel: "Book a Doppler exam",
        title: "Doppler exam at home",
        metaTitle: "Doppler at home in Amman: one or two sides | Curevie",
        metaDescription: "A Doppler exam of the blood vessels at home in Amman and Zarqa, for one side or both.",
        intro: [
          "Doppler is a kind of ultrasound that shows blood moving in the vessels. It can be ordered for one side or both.",
          "Choose what the doctor's request says.",
        ],
        prepare: ["The doctor's request, with the side written on it", "Earlier reports, if you have them"],
      },
    },
  },
  {
    slug: "ecg",
    category: "imaging",
    itemIds: ["e4f2a01b-a7b9-4f12-be2e-f512461a96ba"],
    related: ["echocardiogram", "doctor-home-visit"],
    copy: {
      ar: {
        bookingLabel: "احجز تخطيط قلب",
        title: "تخطيط قلب في البيت",
        metaTitle: "تخطيط قلب في البيت في عمّان: السعر | كيورفي",
        metaDescription: "تخطيط قلب (ECG) في بيتك في عمّان أو الزرقاء، والتقرير يُضاف إلى طلبك.",
        intro: [
          "تخطيط القلب يسجّل كهرباء القلب بأقطاب توضع على الجلد، والمريض مستلقٍ في بيته.",
          "ألم الصدر أو ضيق التنفس المفاجئ حالة طارئة: اتصل على 911 ولا تنتظر موعد التخطيط.",
        ],
        prepare: ["طلب الطبيب إن وجد", "أي تخطيط سابق للمقارنة", "ملابس يسهل فتحها عند الصدر"],
      },
      en: {
        bookingLabel: "Book an ECG",
        title: "ECG at home",
        metaTitle: "ECG at home in Amman: price | Curevie",
        metaDescription: "An ECG (heart tracing) at your home in Amman or Zarqa, with the report added to your order.",
        intro: [
          "An ECG records the heart's electrical activity with electrodes on the skin while the patient lies down at home.",
          "Sudden chest pain or shortness of breath is an emergency: call 911 and do not wait for an ECG appointment.",
        ],
        prepare: ["The doctor's request, if there is one", "Any earlier ECG to compare", "Clothes that open easily at the chest"],
      },
    },
  },
  {
    slug: "echocardiogram",
    category: "imaging",
    itemIds: ["e3ec2dc2-d01b-4b93-8b24-2bd5b33e70a5"],
    related: ["ecg", "doppler"],
    copy: {
      ar: {
        bookingLabel: "احجز إيكو القلب",
        title: "إيكو القلب في البيت",
        metaTitle: "إيكو قلب في البيت في عمّان: السعر | كيورفي",
        metaDescription: "فحص إيكو للقلب بالموجات فوق الصوتية في البيت، في عمّان والزرقاء.",
        intro: [
          "الإيكو صورة للقلب بالموجات فوق الصوتية، تبيّن حركته وصماماته. يفيد في البيت عندما تصعب حركة المريض.",
          "الإيكو غير تخطيط القلب: التخطيط يسجّل الكهرباء، والإيكو يصوّر القلب. اختر ما طلبه الطبيب.",
        ],
        prepare: ["طلب الطبيب المكتوب", "تقارير القلب السابقة"],
      },
      en: {
        bookingLabel: "Book an echocardiogram",
        title: "Echocardiogram at home",
        metaTitle: "Echocardiogram at home in Amman: price | Curevie",
        metaDescription: "A heart ultrasound (echo) at home, in Amman and Zarqa.",
        intro: [
          "An echo is an ultrasound picture of the heart that shows how it and its valves move. At home it helps patients who find it hard to go out.",
          "An echo is not an ECG: the ECG records electricity, the echo takes pictures. Choose what the doctor asked for.",
        ],
        prepare: ["The doctor's written request", "Earlier heart reports"],
      },
    },
  },

  /* ---------------------------------------------------------------- lab */
  {
    slug: "cbc",
    category: "lab-diagnostics",
    itemIds: ["1e69bf11-679f-485f-abcd-e727559700da", "223e75c1-33f2-4772-a414-212438ff8d8b"],
    related: ["iron-ferritin", "vitamin-b12"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص الدم الشامل",
        title: "فحص الدم الشامل (CBC) من البيت",
        metaTitle: "سعر فحص CBC من البيت في عمّان | كيورفي",
        metaDescription: "سعر فحص الدم الشامل (CBC) مع سحب العينة من بيتك في عمّان والزرقاء، ومعه خيار شريحة الدم.",
        intro: ["يوجد خياران: CBC وحده، أو مع فحص شريحة الدم تحت المجهر. اختر ما كتبه الطبيب."],
      },
      en: {
        bookingLabel: "Book a CBC blood test",
        title: "CBC blood test at home",
        metaTitle: "CBC test price at home in Amman | Curevie",
        metaDescription: "The price of a complete blood count (CBC) with sample collection at your home in Amman and Zarqa, with or without a blood film.",
        intro: ["There are two options: the CBC alone, or with a blood film read under the microscope. Choose what the doctor wrote."],
      },
    },
  },
  {
    slug: "diabetes-tests",
    category: "lab-diagnostics",
    itemIds: [
      "3fdffadd-05d9-4243-8519-4acbb3065d9b",
      "6c58c02a-09fc-4d32-a4d0-1c72a043e44a",
      "3518c0c5-bb37-4db4-b030-bd1aa51af7f4",
      "b4da1464-e7fa-4ced-8e0c-c62999424508",
    ],
    related: ["lipid-profile", "kidney-function"],
    copy: {
      ar: {
        bookingLabel: "احجز فحوصات السكر",
        title: "فحص السكر والسكر التراكمي من البيت",
        metaTitle: "سعر فحص السكر التراكمي من البيت | كيورفي",
        metaDescription: "أسعار فحص السكر والسكر التراكمي (HbA1c) وباقات متابعة السكري مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["فحص السكر يعطي قراءة وقت السحب، والتراكمي يبيّن متوسط آخر شهرين إلى ثلاثة. باقة السكري السريع تجمع الاثنين، وباقة المتابعة أوسع."],
      },
      en: {
        bookingLabel: "Book blood sugar tests",
        title: "Blood sugar and HbA1c tests at home",
        metaTitle: "HbA1c test price at home in Amman | Curevie",
        metaDescription: "Prices of blood sugar, HbA1c and diabetes follow-up packages with sample collection at home in Amman and Zarqa.",
        intro: ["A glucose test is a reading at the time of collection; HbA1c shows the average of the last two to three months. The quick package has both, and the follow-up package is wider."],
      },
    },
  },
  {
    slug: "thyroid-tests",
    category: "lab-diagnostics",
    itemIds: [
      "85377cf7-5734-412c-8ac2-12b13a4658a5",
      "e4680a5b-7e0e-4fd9-8340-ec90c5be616d",
      "68c2bc2b-ae67-402a-b605-21f0cd807f4d",
    ],
    related: ["vitamin-d", "iron-ferritin"],
    copy: {
      ar: {
        bookingLabel: "احجز فحوصات الغدة الدرقية",
        title: "فحص الغدة الدرقية من البيت (TSH وFree T4)",
        metaTitle: "سعر فحص الغدة الدرقية من البيت | كيورفي",
        metaDescription: "أسعار فحوصات الغدة الدرقية TSH وFree T4 وباقة الغدة، مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["إذا طلب الطبيب أكثر من فحص للغدة، قارن بين مجموع الفحوصات المفردة وسعر الباقة، لأن الباقة تشمل زيارة السحب."],
      },
      en: {
        bookingLabel: "Book thyroid tests",
        title: "Thyroid tests at home (TSH and Free T4)",
        metaTitle: "Thyroid test price at home in Amman | Curevie",
        metaDescription: "Prices of TSH, Free T4 and the thyroid package, with sample collection at home in Amman and Zarqa.",
        intro: ["If the doctor asked for more than one thyroid test, compare the single prices with the package, because the package includes the collection visit."],
      },
    },
  },
  {
    slug: "vitamin-d",
    category: "lab-diagnostics",
    itemIds: [
      "f142487c-9849-42fd-b7d3-22a5ddc98668",
      "ab402d92-1af3-4812-a572-466444e96240",
    ],
    related: ["vitamin-b12", "calcium"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص فيتامين د",
        title: "فحص فيتامين د من البيت",
        metaTitle: "سعر فحص فيتامين د من البيت | كيورفي",
        metaDescription: "سعر فحص فيتامين د مع سحب العينة من البيت في عمّان والزرقاء، وباقة الفيتامينات والمعادن.",
        intro: ["يمكن طلب الفحص وحده، أو ضمن باقة الفيتامينات والمعادن. إذا كتب الطبيب نوعاً آخر من فحص فيتامين د، ابحث عنه في قائمة التحاليل."],
      },
      en: {
        bookingLabel: "Book a vitamin D test",
        title: "Vitamin D test at home",
        metaTitle: "Vitamin D test price at home in Amman | Curevie",
        metaDescription: "The price of a vitamin D test with sample collection at home in Amman and Zarqa, and the vitamins and minerals package.",
        intro: ["Order the test alone, or within the vitamins and minerals package. If the doctor wrote another type of vitamin D test, look for it in the list of lab tests."],
      },
    },
  },
  {
    slug: "vitamin-b12",
    category: "lab-diagnostics",
    itemIds: ["282485e3-48b5-4692-bf5d-b803ef844dad", "ab402d92-1af3-4812-a572-466444e96240"],
    related: ["vitamin-d", "cbc", "iron-ferritin"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص فيتامين ب12",
        title: "فحص فيتامين ب12 من البيت",
        metaTitle: "سعر فحص فيتامين ب12 من البيت | كيورفي",
        metaDescription: "سعر فحص فيتامين B12 مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["يمكن طلب الفحص وحده، أو ضمن باقة الفيتامينات والمعادن إذا أردت أكثر من فيتامين."],
      },
      en: {
        bookingLabel: "Book a vitamin B12 test",
        title: "Vitamin B12 test at home",
        metaTitle: "Vitamin B12 test price at home in Amman | Curevie",
        metaDescription: "The price of a vitamin B12 test with sample collection at home in Amman and Zarqa.",
        intro: ["Order the test alone, or within the vitamins and minerals package if you want more than one vitamin."],
      },
    },
  },
  {
    slug: "iron-ferritin",
    category: "lab-diagnostics",
    itemIds: [
      "c272c1f4-0c60-4a51-b439-16eb60a6552d",
      "5c604347-6989-4120-99fe-b471fc92ae1b",
      "b3ba958a-b862-4b67-8c0b-c3da821bacd5",
    ],
    related: ["cbc", "vitamin-b12"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص الحديد ومخزونه",
        title: "فحص الحديد ومخزون الحديد من البيت",
        metaTitle: "سعر فحص مخزون الحديد من البيت | كيورفي",
        metaDescription: "أسعار فحص الحديد ومخزون الحديد (الفيريتين) وباقة فقر الدم، مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["الحديد يقيس ما في الدم الآن، والفيريتين يبيّن المخزون. باقة فقر الدم تجمع صورة الدم وفحوصات الحديد."],
      },
      en: {
        bookingLabel: "Book iron and ferritin tests",
        title: "Iron and ferritin tests at home",
        metaTitle: "Ferritin test price at home in Amman | Curevie",
        metaDescription: "Prices of iron, ferritin and the anaemia package, with sample collection at home in Amman and Zarqa.",
        intro: ["Iron measures what is in the blood now; ferritin shows what is stored. The anaemia package has the blood count and the iron tests."],
      },
    },
  },
  {
    slug: "lipid-profile",
    category: "lab-diagnostics",
    itemIds: [
      "34c6957c-9288-4eeb-8e9e-4f4841bb77e5",
      "bd805568-36fb-443f-a0f6-6dbd8e709552",
      "5a431549-539e-4ed8-be3a-3ff9fff03168",
      "c529ac24-c933-4747-ad55-b5770b295184",
      "255bc191-7fc8-404e-a1a3-8e41896cad83",
      "db403c15-9ab0-4773-a061-9c3f8c155e6a",
    ],
    related: ["diabetes-tests", "liver-function"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص الدهون",
        title: "فحص الكولسترول والدهون من البيت",
        metaTitle: "سعر فحص الدهون والكولسترول من البيت | كيورفي",
        metaDescription: "أسعار ملف الدهون وفحص الكولسترول الكلي والنافع والضار والدهون الثلاثية، مع سحب العينة من البيت.",
        intro: ["ملف الدهون يجمع الفحوصات الأربعة ويشمل زيارة السحب. ويمكن طلب أي فحص وحده إذا كان هذا ما طلبه الطبيب."],
      },
      en: {
        bookingLabel: "Book a lipid profile",
        title: "Cholesterol and lipid tests at home",
        metaTitle: "Lipid profile price at home in Amman | Curevie",
        metaDescription: "Prices of the lipid profile, total cholesterol, HDL, LDL and triglycerides, with sample collection at home.",
        intro: ["The lipid profile has all four tests and includes the collection visit. Any one of them can be ordered alone if that is what the doctor asked for."],
      },
    },
  },
  {
    slug: "kidney-function",
    category: "lab-diagnostics",
    itemIds: [
      "45b8346b-37ce-4170-9c6d-10b98fc0aeed",
      "d82ddd9e-b714-40e1-8cbc-4129c903cc1c",
      "5ff7fc6c-64b6-42a8-a297-c68395fc82ef",
      "93c14333-bcd6-4ea5-ac67-b772bede1605",
      "db090a30-2c9f-4787-96e7-aacef16f277b",
      "4ff0d97a-1c64-4733-9d90-600adf261860",
    ],
    related: ["uric-acid", "diabetes-tests"],
    copy: {
      ar: {
        bookingLabel: "احجز فحوصات وظائف الكلى",
        title: "فحص وظائف الكلى من البيت",
        metaTitle: "سعر فحص وظائف الكلى من البيت | كيورفي",
        metaDescription: "أسعار وظائف الكلى (KFT) والكرياتينين واليوريا وأملاح الدم، مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["يوجد باقتان للكلى: السريعة والموسّعة التي تضيف الأملاح والكالسيوم وحمض اليوريك. ويمكن طلب الكرياتينين أو اليوريا وحدهما."],
      },
      en: {
        bookingLabel: "Book kidney function tests",
        title: "Kidney function tests at home",
        metaTitle: "Kidney function test price at home | Curevie",
        metaDescription: "Prices of kidney function tests (KFT), creatinine, urea and electrolytes, with sample collection at home in Amman and Zarqa.",
        intro: ["There are two kidney packages: the quick one, and the extended one that adds electrolytes, calcium and uric acid. Creatinine or urea can also be ordered alone."],
      },
    },
  },
  {
    slug: "liver-function",
    category: "lab-diagnostics",
    itemIds: [
      "a6f98def-b732-4aab-bdbe-869149429466",
      "8a47f52c-378e-4c62-a9af-eda0e13f49e8",
      "bdb1a83f-10c0-4026-a812-01fb216d57fd",
      "24c33aad-cfea-46c1-bc96-c8e0ebcacc7e",
    ],
    related: ["hepatitis-tests", "lipid-profile"],
    copy: {
      ar: {
        bookingLabel: "احجز فحوصات وظائف الكبد",
        title: "فحص وظائف الكبد من البيت",
        metaTitle: "سعر فحص وظائف الكبد من البيت | كيورفي",
        metaDescription: "أسعار وظائف الكبد (LFT) وإنزيمات ALT وAST وGGT، مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["باقة وظائف الكبد فيها خمسة فحوصات وتشمل زيارة السحب. ويمكن طلب إنزيم واحد إذا كان الطبيب يتابعه وحده."],
      },
      en: {
        bookingLabel: "Book liver function tests",
        title: "Liver function tests at home",
        metaTitle: "Liver function test price at home | Curevie",
        metaDescription: "Prices of liver function tests (LFT), ALT, AST and GGT, with sample collection at home in Amman and Zarqa.",
        intro: ["The liver package has five tests and includes the collection visit. One enzyme can be ordered alone if the doctor follows only that one."],
      },
    },
  },
  {
    slug: "h-pylori",
    category: "lab-diagnostics",
    itemIds: ["a12c0bde-8b04-4955-97c2-295ac5b53d1f", "62be878f-eb44-42c4-a0b9-b793ba6d2cc8"],
    related: ["cbc"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص جرثومة المعدة",
        title: "فحص جرثومة المعدة من البيت",
        metaTitle: "سعر فحص جرثومة المعدة من البيت | كيورفي",
        metaDescription: "سعر فحص جرثومة المعدة بعينة براز أو بفحص الأجسام المضادة في الدم، من البيت في عمّان والزرقاء.",
        intro: ["يوجد فحصان: واحد يبحث عن الجرثومة نفسها في عينة براز، وواحد يبحث عن الأجسام المضادة في الدم. اختر ما كتبه الطبيب، واسأله عن أدوية المعدة التي تأخذها قبل الفحص."],
      },
      en: {
        bookingLabel: "Book an H. pylori test",
        title: "H. pylori test at home",
        metaTitle: "H. pylori test price at home in Amman | Curevie",
        metaDescription: "The price of an H. pylori stool test or blood antibody test, from home in Amman and Zarqa.",
        intro: ["There are two tests: one looks for the bacteria in a stool sample, the other for antibodies in the blood. Choose what the doctor wrote, and ask them about stomach medicines you take before the test."],
      },
    },
  },
  {
    slug: "pregnancy-blood-test",
    category: "lab-diagnostics",
    itemIds: ["90385d76-f341-4392-82aa-6bfdf5a77614"],
    related: ["fertility-hormones", "cbc"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص الحمل بالدم",
        title: "فحص الحمل بالدم من البيت (Beta-hCG)",
        metaTitle: "سعر فحص الحمل بالدم من البيت | كيورفي",
        metaDescription: "سعر فحص هرمون الحمل في الدم (Beta-hCG) مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["يختلف عن فحص البول المنزلي بأنه يعطي رقماً لمستوى الهرمون، ويستعمله الطبيب للمتابعة في بداية الحمل."],
      },
      en: {
        bookingLabel: "Book a pregnancy blood test",
        title: "Blood pregnancy test at home (Beta-hCG)",
        metaTitle: "Blood pregnancy test price at home | Curevie",
        metaDescription: "The price of the pregnancy hormone blood test (Beta-hCG) with sample collection at home in Amman and Zarqa.",
        intro: ["Unlike a home urine test, it gives a number for the hormone level, which the doctor uses to follow early pregnancy."],
      },
    },
  },
  {
    slug: "fertility-hormones",
    category: "lab-diagnostics",
    itemIds: ["2bb25422-3142-4ac7-8ff5-1ad64853e508", "ab2a9052-5729-48fe-9bbb-02b8484bd646"],
    related: ["pregnancy-blood-test", "thyroid-tests"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص هرمونات FSH وLH",
        title: "فحص هرمونات FSH وLH من البيت",
        metaTitle: "سعر فحص FSH وLH من البيت | كيورفي",
        metaDescription: "أسعار فحص هرموني FSH وLH مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["يُطلب الفحصان معاً غالباً. قد يحدد الطبيب يوماً معيناً من الدورة للسحب، فاختر موعد الزيارة حسب ذلك."],
      },
      en: {
        bookingLabel: "Book FSH and LH tests",
        title: "FSH and LH hormone tests at home",
        metaTitle: "FSH and LH test price at home | Curevie",
        metaDescription: "Prices of the FSH and LH hormone tests with sample collection at home in Amman and Zarqa.",
        intro: ["The two are often requested together. The doctor may ask for a certain day of the cycle, so choose the visit date to match."],
      },
    },
  },
  {
    slug: "hepatitis-tests",
    category: "lab-diagnostics",
    itemIds: ["099e678f-b09d-4755-9c50-30d864c23b51", "b51a2823-c48e-4b11-8d91-a5b006278170"],
    related: ["liver-function", "cbc"],
    copy: {
      ar: {
        bookingLabel: "احجز فحوصات التهاب الكبد",
        title: "فحص التهاب الكبد ب وج من البيت",
        metaTitle: "سعر فحص التهاب الكبد من البيت | كيورفي",
        metaDescription: "أسعار فحص التهاب الكبد ب (HBsAg) والتهاب الكبد ج (Anti-HCV) مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["يُطلب الفحصان كثيراً قبل العمليات أو الزواج أو العمل. تأكد من الجهة التي تطلب النتيجة أي فحص تريد بالضبط."],
      },
      en: {
        bookingLabel: "Book hepatitis B and C tests",
        title: "Hepatitis B and C tests at home",
        metaTitle: "Hepatitis test price at home in Amman | Curevie",
        metaDescription: "Prices of hepatitis B (HBsAg) and hepatitis C (Anti-HCV) tests with sample collection at home in Amman and Zarqa.",
        intro: ["These are often requested before surgery, marriage or a job. Check with whoever needs the result exactly which test they want."],
      },
    },
  },
  {
    slug: "prostate-psa",
    category: "lab-diagnostics",
    itemIds: ["70ef73d1-548f-44d9-b213-2efa1563f52a", "fa5948a1-8ddd-492d-96ca-5ad48d9f2fda"],
    related: ["cbc", "vitamin-d"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص البروستاتا",
        title: "فحص البروستاتا (PSA) من البيت",
        metaTitle: "سعر فحص PSA من البيت في عمّان | كيورفي",
        metaDescription: "سعر فحص PSA للبروستاتا مع سحب العينة من البيت في عمّان والزرقاء، وباقة صحة الرجال.",
        intro: ["النتيجة رقم يقرأه الطبيب مع العمر والتاريخ الطبي، فجهّز أي نتيجة PSA سابقة للمقارنة."],
      },
      en: {
        bookingLabel: "Book a PSA test",
        title: "Prostate test (PSA) at home",
        metaTitle: "PSA test price at home in Amman | Curevie",
        metaDescription: "The price of a PSA prostate test with sample collection at home in Amman and Zarqa, and the men's health package.",
        intro: ["The result is a number the doctor reads together with age and history, so keep any earlier PSA result to compare."],
      },
    },
  },
  {
    slug: "uric-acid",
    category: "lab-diagnostics",
    itemIds: ["09f4b4a0-ee15-4c57-b3d3-eb2342b9f7dd", "d82ddd9e-b714-40e1-8cbc-4129c903cc1c"],
    related: ["rheumatoid-factor", "kidney-function"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص حمض اليوريك",
        title: "فحص حمض اليوريك (النقرس) من البيت",
        metaTitle: "سعر فحص حمض اليوريك من البيت | كيورفي",
        metaDescription: "سعر فحص حمض اليوريك في الدم مع سحب العينة من البيت في عمّان والزرقاء.",
        intro: ["يمكن طلبه وحده، أو ضمن باقة الكلى الموسّعة إذا طلب الطبيب فحوصات الكلى معه."],
      },
      en: {
        bookingLabel: "Book a uric acid test",
        title: "Uric acid (gout) test at home",
        metaTitle: "Uric acid test price at home | Curevie",
        metaDescription: "The price of a uric acid blood test with sample collection at home in Amman and Zarqa.",
        intro: ["Order it alone, or within the extended kidney package if the doctor asked for kidney tests too."],
      },
    },
  },
  {
    slug: "rheumatoid-factor",
    category: "lab-diagnostics",
    itemIds: ["59ad7c27-7f5f-4e21-91d2-935d7a1f4a0e", "0d6ca5d9-078b-422f-9057-a8b9cf40e371"],
    related: ["uric-acid", "cbc"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص الروماتيزم",
        title: "فحص الروماتيزم (RF) من البيت",
        metaTitle: "سعر فحص الروماتيزم من البيت | كيورفي",
        metaDescription: "سعر فحص عامل الروماتويد (RF) مع سحب العينة من البيت في عمّان والزرقاء، وباقة العظام والروماتيزم.",
        intro: ["إذا طلب الطبيب أكثر من فحص للمفاصل، انظر إلى باقة العظام والروماتيزم ومحتوياتها قبل أن تختار."],
      },
      en: {
        bookingLabel: "Book a rheumatoid factor test",
        title: "Rheumatoid factor (RF) test at home",
        metaTitle: "Rheumatoid factor test price at home | Curevie",
        metaDescription: "The price of a rheumatoid factor (RF) test with sample collection at home in Amman and Zarqa, and the bones and rheumatism package.",
        intro: ["If the doctor asked for more than one joint test, look at the bones and rheumatism package and what it contains before choosing."],
      },
    },
  },
  {
    slug: "calcium",
    category: "lab-diagnostics",
    itemIds: ["e6dbacc9-4e44-45f4-b24a-6e5d5443a79a", "1a00535d-ce34-4187-95e6-6634fc8dc39a"],
    related: ["vitamin-d", "kidney-function"],
    copy: {
      ar: {
        bookingLabel: "احجز فحص الكالسيوم",
        title: "فحص الكالسيوم في الدم من البيت",
        metaTitle: "سعر فحص الكالسيوم من البيت | كيورفي",
        metaDescription: "سعر فحص الكالسيوم في الدم مع سحب العينة من البيت في عمّان والزرقاء، وباقة هشاشة العظام.",
        intro: ["يمكن طلبه وحده، أو ضمن باقة هشاشة العظام التي تجمع فحوصات العظام في سحبة واحدة."],
      },
      en: {
        bookingLabel: "Book a calcium test",
        title: "Blood calcium test at home",
        metaTitle: "Calcium test price at home in Amman | Curevie",
        metaDescription: "The price of a blood calcium test with sample collection at home in Amman and Zarqa, and the osteoporosis package.",
        intro: ["Order it alone, or within the osteoporosis package, which puts the bone tests in one collection."],
      },
    },
  },
  {
    slug: "full-checkup",
    category: "lab-diagnostics",
    itemIds: ["3067a574-58d3-4412-97c9-7b0a0ecd4682", "03f07cb4-891d-43c0-842e-886961454268"],
    related: ["vitamin-d", "thyroid-tests", "lipid-profile"],
    copy: {
      ar: {
        bookingLabel: "احجز فحصاً شاملاً",
        title: "فحص شامل من البيت",
        metaTitle: "باقة فحص شامل من البيت: السعر والمحتوى | كيورفي",
        metaDescription: "باقات الفحص الشامل والفحص العام مع سحب العينة من البيت في عمّان والزرقاء، ومحتويات كل باقة وسعرها.",
        intro: ["الباقة الشاملة أوسع وفيها أكبر عدد من الفحوصات، وباقة الفحص العام أقصر وأقل سعراً. محتويات كل واحدة مكتوبة تحتها، والسعر يشمل زيارة السحب."],
        faqItems: [
          { question: "أي باقة أختار؟", answer: "قارن محتويات الباقتين مع ما طلبه طبيبك. وإذا لم يكن عندك طلب من طبيب، تواصل معنا أو اسأل طبيبك أولاً." },
        ],
      },
      en: {
        bookingLabel: "Book a full check-up",
        title: "Full check-up blood tests at home",
        metaTitle: "Full check-up package at home: price and tests | Curevie",
        metaDescription: "Comprehensive and general check-up packages with sample collection at home in Amman and Zarqa, with what each contains and its price.",
        intro: ["The comprehensive package is the widest and has the most tests; the general check is shorter and costs less. What each contains is written below it, and the price includes the collection visit."],
        faqItems: [
          { question: "Which package should I choose?", answer: "Compare what is in each with what your doctor asked for. Without a doctor's request, contact us or ask your doctor first." },
        ],
      },
    },
  },
];

export function getServiceTopic(category: string, slug: string) {
  return SERVICE_TOPICS.find((topic) => topic.category === category && topic.slug === slug);
}

export function getCategoryTopics(category: PublicServiceCategorySlug) {
  return SERVICE_TOPICS.filter((topic) => topic.category === category);
}

/** Related pages of a topic; slugs are unique across categories. */
export function getRelatedTopics(topic: ServiceTopic) {
  return topic.related
    .map((slug) => SERVICE_TOPICS.find((item) => item.slug === slug))
    .filter((item): item is ServiceTopic => Boolean(item));
}
