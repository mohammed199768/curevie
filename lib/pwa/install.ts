import { useSyncExternalStore } from "react";

/** Chrome / Edge fire it when the app can be installed; the prompt may only be shown from a click. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface InstallState {
  /** The browser's own install dialog can be opened. */
  canPrompt: boolean;
  /** Installed during this page load. */
  installed: boolean;
}

const SERVER_STATE: InstallState = { canPrompt: false, installed: false };

let deferred: BeforeInstallPromptEvent | null = null;
let state: InstallState = SERVER_STATE;
let listening = false;
const listeners = new Set<() => void>();

function setState(next: InstallState) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Call once per page load, as early as possible: the event fires only once, often before the dashboard mounts. */
export function listenForInstallPrompt() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    setState({ canPrompt: true, installed: false });
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    setState({ canPrompt: false, installed: true });
  });
}

/** Opens the browser's install dialog; resolves true when the user accepted. */
export async function promptInstall() {
  const event = deferred;
  if (!event) return false;
  deferred = null;
  setState({ ...state, canPrompt: false });
  await event.prompt();
  const choice = await event.userChoice;
  return choice.outcome === "accepted";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstallPrompt(): InstallState {
  return useSyncExternalStore(subscribe, () => state, () => SERVER_STATE);
}
