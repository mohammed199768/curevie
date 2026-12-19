"use client";

import { Share, SquarePlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { isIos, isStandalone, registerServiceWorker } from "@/lib/pwa/device";
import { listenForInstallPrompt, promptInstall, useInstallPrompt } from "@/lib/pwa/install";

const DISMISS_KEY = "curevie.install-banner.dismissed-at";
const DISMISS_DAYS = 14;
const SHOW_DELAY_MS = 2500;

/** Apps that open links in their own browser, where iPhone's "Add to Home Screen" is missing. */
const IN_APP_BROWSER = /FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|Line\//i;

function recentlyDismissed() {
  try {
    const at = Number(window.localStorage.getItem(DISMISS_KEY));
    return at > 0 && Date.now() - at < DISMISS_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

function rememberDismissed() {
  try {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    // Private mode: the banner simply comes back on the next visit.
  }
}

/** Phones and tablets; computers install from the browser's own address-bar button. */
function isTouchDevice() {
  return isIos() || /Android/i.test(navigator.userAgent) || window.matchMedia("(max-width: 767px)").matches;
}

/**
 * Every page: registers the service worker, keeps the browser's one-time install offer and, on phones,
 * offers the app from the first visit. Android/Chrome: one tap opens the browser's own install dialog.
 * iPhone/iPad (no install API): one tap opens a three-step "Add to Home Screen" guide.
 */
export function InstallAppBanner() {
  const t = useTranslations("installApp");
  const { canPrompt } = useInstallPrompt();
  const [mode, setMode] = useState<"none" | "prompt" | "ios">("none");
  const [guideOpen, setGuideOpen] = useState(false);
  const [inAppBrowser, setInAppBrowser] = useState(false);

  useEffect(() => {
    listenForInstallPrompt();
    if (!("serviceWorker" in navigator)) return;
    const start = () => {
      registerServiceWorker().catch(() => undefined);
    };
    if (document.readyState === "complete") {
      start();
      return;
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    if (isStandalone() || recentlyDismissed() || !isTouchDevice()) return;
    if (!canPrompt && !isIos()) return;
    const timer = window.setTimeout(() => {
      setInAppBrowser(IN_APP_BROWSER.test(navigator.userAgent));
      setMode(canPrompt ? "prompt" : "ios");
    }, SHOW_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [canPrompt]);

  const dismiss = () => {
    rememberDismissed();
    setGuideOpen(false);
    setMode("none");
  };

  const install = async () => {
    if (mode === "ios") {
      setGuideOpen(true);
      return;
    }
    const accepted = await promptInstall().catch(() => false);
    if (accepted) setMode("none");
    else dismiss();
  };

  if (mode === "none") return null;

  return (
    <>
      <div
        role="region"
        aria-label={t("title")}
        className="fixed inset-x-3 top-[calc(env(safe-area-inset-top)+0.75rem)] z-[120] mx-auto max-w-md"
      >
        <div className="flex items-center gap-3 rounded-2xl border border-black/5 bg-white p-3 text-start shadow-[0_14px_40px_rgba(16,77,73,0.2)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/pwa-192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-5 text-[#0f2d2a]">{t("title")}</p>
            <p className="text-xs leading-5 text-[#5b6b68]">{t("hint")}</p>
          </div>
          <button
            type="button"
            onClick={() => void install()}
            className="min-h-10 shrink-0 rounded-full bg-[#104d49] px-4 text-sm font-semibold text-white transition hover:bg-[#0d3f3c]"
          >
            {t("install")}
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t("close")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5b6b68] transition hover:bg-black/5"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      {guideOpen ? (
        <div className="fixed inset-0 z-[130] flex items-end justify-center bg-black/45" onClick={() => setGuideOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            className="w-full max-w-md rounded-t-[1.75rem] bg-white px-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-5 text-start shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p id="install-guide-title" className="text-lg font-semibold text-[#0f2d2a]">
                {t("iosTitle")}
              </p>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label={t("close")}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#5b6b68] transition hover:bg-black/5"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            {inAppBrowser ? (
              <p className="mb-4 rounded-2xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">{t("iosOpenSafari")}</p>
            ) : null}

            <ol className="space-y-3">
              <li className="flex items-center gap-3 rounded-2xl bg-[#f3f7f5] p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#007aff] shadow-sm">
                  <Share className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-[0.95rem] leading-6 text-[#0f2d2a]">{t("iosStep1")}</span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl bg-[#f3f7f5] p-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#0f2d2a] shadow-sm">
                  <SquarePlus className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-[0.95rem] leading-6 text-[#0f2d2a]">{t("iosStep2")}</span>
              </li>
              <li className="flex items-center gap-3 rounded-2xl bg-[#f3f7f5] p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/pwa-192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />
                <span className="text-[0.95rem] leading-6 text-[#0f2d2a]">{t("iosStep3")}</span>
              </li>
            </ol>

            <button
              type="button"
              onClick={dismiss}
              className="mt-5 min-h-12 w-full rounded-full bg-[#104d49] text-base font-semibold text-white transition hover:bg-[#0d3f3c]"
            >
              {t("gotIt")}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
