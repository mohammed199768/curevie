"use client";

/**
 * The page side of the voice assistant's page tools (R-013): one request from the worker (`curevie.page`), one
 * answer with the screen as it is afterwards. Pages open by key from a fixed list, never by URL; forms are reached
 * only through the registry (page-registry.ts); nothing here presses a button that sends an order.
 *
 * Requests: {op:"read"} · {op:"open", page} · {op:"pick", entry} · {op:"fill", fields} · {op:"press", button} ·
 * {op:"point", target}. Answer: {ok, screen, …}. The contract's version is PAGE_TOOLS_VERSION below.
 */

import {
  fillAssistantField,
  glowAssistantTarget,
  pickAssistantEntry,
  pressAssistantAction,
  readAssistantForm,
  type AssistantPartSnapshot,
  type AssistantResult,
} from "@/lib/voice/page-registry";

/**
 * The contract version this page understands (POST /assistant/sessions page_tools).
 * 1: the guest booking popup. 2: also the signed-in order page (/requests/new), so signed-in patients get the
 * on-screen mode too.
 */
export const PAGE_TOOLS_VERSION = 2;

/** Page keys the assistant may open, and where they are (under /<locale>). */
const PAGES: Record<string, string> = {
  home: "",
  doctor_visits: "/services/medical-visits",
  nursing: "/services/home-nursing",
  physical_therapy: "/services/physical-therapy",
  occupational_therapy: "/services/occupational-therapy",
  imaging: "/services/imaging",
  lab_tests: "/services/lab-diagnostics",
  care_programs: "/services/care-programs",
  about: "/about",
  contact: "/contact",
  track_order: "/track",
  login: "/login",
  register: "/register",
  // Signed-in patients (the pages redirect to the login page otherwise).
  my_orders: "/requests",
  my_reports: "/reports",
  my_profile: "/profile",
};

export interface PageToolsHost {
  locale: string;
  /** Client-side navigation (next/navigation router.push). */
  navigate: (path: string) => void;
  /** Opens the booking form at its first screen. */
  openBooking: () => void;
}

interface Screen {
  page: string;
  title: string;
  form?: AssistantPartSnapshot;
  /** The page's main headings, when no form is showing. */
  headings?: string[];
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function pageKey(locale: string) {
  const path = window.location.pathname.replace(new RegExp(`^/${locale}(?=/|$)`), "").replace(/\/+$/, "");
  const known = Object.entries(PAGES).find(([, value]) => value === path);
  return known ? known[0] : path.slice(0, 80) || "home";
}

function readScreen(host: PageToolsHost): Screen {
  const form = readAssistantForm();
  const screen: Screen = { page: pageKey(host.locale), title: document.title.slice(0, 120) };
  if (form) return { ...screen, form };
  const headings = Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2"))
    .map((element) => (element.textContent || "").replace(/\s+/g, " ").trim().slice(0, 90))
    .filter(Boolean)
    .slice(0, 6);
  return headings.length ? { ...screen, headings } : screen;
}

async function open(host: PageToolsHost, page: unknown) {
  if (page === "booking_form") {
    host.openBooking();
    await wait(200);
    return { ok: true };
  }
  if (typeof page !== "string" || !(page in PAGES)) return { ok: false, error: "Unknown page." };
  const target = `/${host.locale}${PAGES[page]}`;
  if (window.location.pathname.replace(/\/+$/, "") !== target) {
    host.navigate(target);
    // The new page is on screen when the address changed; give it a moment to render its headings.
    for (let i = 0; i < 55 && window.location.pathname.replace(/\/+$/, "") !== target; i += 1) await wait(100);
    await wait(250);
  }
  return { ok: window.location.pathname.replace(/\/+$/, "") === target };
}

/** Runs one request from the worker and answers with the screen as it is now. */
export async function runPageTool(host: PageToolsHost, request: Record<string, unknown>) {
  const op = request.op;
  let answer: Record<string, unknown>;
  if (op === "read") {
    answer = { ok: true };
  } else if (op === "open") {
    answer = await open(host, request.page);
  } else if (op === "pick") {
    answer = { ...pickAssistantEntry(request.entry) };
    // The booking popup opens at once; a signed-in patient's order page has to load first.
    for (let i = 0; answer.ok && i < 50 && !readAssistantForm(); i += 1) await wait(100);
    await wait(250);
  } else if (op === "fill") {
    const fields = request.fields && typeof request.fields === "object" ? (request.fields as Record<string, unknown>) : {};
    const results: Record<string, AssistantResult> = {};
    for (const [field, value] of Object.entries(fields).slice(0, 12)) results[field] = fillAssistantField(field, value);
    // The form's state lands on the next render: read the screen after it.
    await wait(120);
    const filled = Object.keys(results).filter((field) => results[field].ok);
    if (filled.length) glowAssistantTarget(filled[filled.length - 1]);
    answer = { ok: filled.length > 0, results };
  } else if (op === "press") {
    answer = { ...pressAssistantAction(String(request.button || "")) };
    await wait(200);
  } else if (op === "point") {
    answer = { ok: glowAssistantTarget(String(request.target || "")) };
    if (!answer.ok) answer.error = "This is not on the screen now.";
  } else {
    answer = { ok: false, error: "Unknown request." };
  }
  return { ...answer, screen: readScreen(host) };
}
