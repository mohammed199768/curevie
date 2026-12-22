"use client";

/**
 * What the voice assistant can see and do on the page (R-013, study §6.5 and §6.11).
 *
 * The assistant never scans or clicks the DOM. A form registers a "part" here: its fields and buttons, read fresh
 * from the form's own state, and setters that go through that same state. The worker's page tools reach the parts
 * only through `curevie.page` (lib/voice/page-tools.ts), and the page reports what happens on screen back to the
 * worker with emitAssistantEvent. A button that sends, pays or deletes is marked `commit`: only the visitor presses
 * it. Elements carry `data-assistant="<id>"` so the assistant can make them glow.
 */

import { useEffect, useRef } from "react";

export interface AssistantField {
  id: string;
  label: string;
  /** What the field shows now ("" when empty). Never a password, a code that was not typed, or an ID image. */
  value: string;
  required?: boolean;
  error?: string | null;
  options?: { value: string; label: string }[];
}

export interface AssistantAction {
  id: string;
  label: string;
  /** Sends, pays or deletes: only the visitor presses it. */
  commit?: boolean;
  disabled?: boolean;
}

export interface AssistantPartSnapshot {
  form?: string;
  title?: string;
  step?: string;
  info?: Record<string, string | number | boolean | null>;
  fields?: AssistantField[];
  actions?: AssistantAction[];
}

export interface AssistantResult {
  ok: boolean;
  /** What the field shows after a fill. */
  value?: string;
  error?: string;
  /** Something the assistant should know, e.g. the value is saved but its screen is not showing yet. */
  note?: string;
}

export interface AssistantPart {
  /** Parts with a higher number are asked first (the form on the current page before the site-wide popup). */
  priority?: number;
  /** What this part shows now; null when it is not on screen. */
  snapshot: () => AssistantPartSnapshot | null;
  /** undefined: the field is not this part's. */
  fill?: (field: string, value: unknown) => AssistantResult | undefined;
  press?: (action: string) => AssistantResult | undefined;
  /** Opens the form with a catalog entry chosen (the booking form). */
  pick?: (entry: unknown) => AssistantResult | undefined;
}

export type AssistantEvent = { type: string } & Record<string, string | number | boolean | null>;

const parts = new Map<string, { current: AssistantPart }>();
let eventSink: ((event: AssistantEvent) => void) | null = null;

/** Registers a form (or a piece of one) with the assistant while the component is mounted. */
export function useAssistantPart(id: string, part: AssistantPart) {
  // Kept current on every render, so a snapshot or a fill always sees the form's latest state.
  const ref = useRef(part);
  ref.current = part;
  useEffect(() => {
    parts.set(id, ref);
    return () => {
      if (parts.get(id) === ref) parts.delete(id);
    };
  }, [id]);
}

/** The forms on screen as one snapshot, or null when none is showing. */
export function readAssistantForm(): AssistantPartSnapshot | null {
  const shown = Array.from(parts.values())
    .map((part) => part.current.snapshot())
    .filter((snapshot): snapshot is AssistantPartSnapshot => snapshot !== null);
  if (!shown.length) return null;
  return shown.reduce<AssistantPartSnapshot>(
    (merged, snapshot) => ({
      ...merged,
      ...snapshot,
      info: { ...merged.info, ...snapshot.info },
      fields: [...(merged.fields || []), ...(snapshot.fields || [])],
      actions: [...(merged.actions || []), ...(snapshot.actions || [])],
    }),
    {},
  );
}

function firstAnswer(run: (part: AssistantPart) => AssistantResult | undefined, missing: string): AssistantResult {
  const ordered = Array.from(parts.values()).sort((a, b) => (b.current.priority || 0) - (a.current.priority || 0));
  for (const part of ordered) {
    const result = run(part.current);
    if (result) return result;
  }
  return { ok: false, error: missing };
}

export function fillAssistantField(field: string, value: unknown) {
  return firstAnswer((part) => part.fill?.(field, value), "This field is not on the screen.");
}

export function pressAssistantAction(action: string) {
  return firstAnswer((part) => part.press?.(action), "This button is not on the screen.");
}

export function pickAssistantEntry(entry: unknown) {
  return firstAnswer((part) => part.pick?.(entry), "The booking form is not available on this page.");
}

/** While a call is live, the voice panel sends these to the worker; otherwise they go nowhere. */
export function setAssistantEventSink(sink: ((event: AssistantEvent) => void) | null) {
  eventSink = sink;
}

export function emitAssistantEvent(type: string, data: Record<string, string | number | boolean | null> = {}) {
  eventSink?.({ type, ...data });
}

const GLOW_MS = 2400;

/** Scrolls to the element marked data-assistant="<target>" and makes it glow for a moment. */
export function glowAssistantTarget(target: string): boolean {
  if (typeof document === "undefined" || !/^[a-z_]{1,40}$/.test(target)) return false;
  const element = document.querySelector<HTMLElement>(`[data-assistant~="${target}"]`);
  if (!element) return false;
  element.scrollIntoView({ block: "center", behavior: "smooth" });
  element.removeAttribute("data-assistant-glow");
  // Restart the animation when the same target glows twice in a row.
  void element.offsetWidth;
  element.setAttribute("data-assistant-glow", "");
  window.setTimeout(() => element.removeAttribute("data-assistant-glow"), GLOW_MS);
  return true;
}
