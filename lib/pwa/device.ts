/**
 * Installed-app helpers for this browser: the service worker (installable app + offline page) and device checks.
 * Browser-only; call from effects and click handlers.
 */

const SW_URL = "/sw.js";

let registering: Promise<ServiceWorkerRegistration> | null = null;

export function isIos() {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac with a touch screen.
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

/** Opened as an installed app (home screen / desktop app window). */
export function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Registers /sw.js once per page load (the browser keeps the same registration across loads). */
export function registerServiceWorker() {
  if (!registering) {
    registering = navigator.serviceWorker
      .register(SW_URL, { scope: "/", updateViaCache: "none" })
      .catch((err) => {
        registering = null;
        throw err;
      });
  }
  return registering;
}
