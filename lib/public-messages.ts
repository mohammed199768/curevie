import type { AbstractIntlMessages } from "next-intl";

/**
 * Translations only the patient's account pages (or nothing) use. They are not sent with public pages: the full
 * set was most of the weight of every page. The dashboard layout provides everything.
 * `npm run seo:messages` fails if a public page starts using one of these.
 */
const ACCOUNT_ONLY_NAMESPACES = [
  "hero",
  "services",
  "howItWorks",
  "stats",
  "cta",
  "dashboard",
  "requests",
  "chatPage",
  "enums",
  "dashboardPage",
  "invoicesPage",
  "invoiceDetailPage",
  "notificationsPage",
  "newRequestPage",
  "testimonials",
  "reportsPage",
  "profilePage",
  "orderDetail",
  "requestsPage",
] as const;

export function pickPublicMessages(messages: AbstractIntlMessages): AbstractIntlMessages {
  return Object.fromEntries(Object.entries(messages).filter(([name]) => !(ACCOUNT_ONLY_NAMESPACES as readonly string[]).includes(name)));
}
