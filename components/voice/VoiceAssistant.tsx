"use client";

/**
 * The voice assistant on the patient site (R-013): a small avatar in the corner, the consent step, then a call with
 * the voice worker over LiveKit. During the call a slim bar shows the avatar (listening, thinking, speaking), the
 * last words said, and mute and hang-up; tapping it opens the whole conversation. The bar is at the top of the
 * screen, so it never covers the form the assistant fills in front of the visitor or the buttons at its bottom.
 *
 * The worker talks to this page through LiveKit RPC; only calls from the room's agent are accepted:
 * - curevie.page {op, …}                   → the page tools (lib/voice/page-tools.ts): read the screen, open a
 *                                            page, pick a visit, fill the booking form, press its buttons, glow
 * - curevie.open_id_camera {name}          → show the ID photo step (orders taken by voice)
 * - curevie.show_order {reference, track_url}
 * and this page tells the worker what happens on screen: curevie.page_event {type, …} (page-registry.ts
 * emitAssistantEvent) and curevie.id_photo_done {token} after an ID upload in this panel.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { isAxiosError } from "axios";
import {
  Camera,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  X,
} from "lucide-react";
import type { RemoteTrack, RpcInvocationData, TextStreamReader } from "livekit-client";
import { assistantApi, useVoiceAssistantStatus } from "@/lib/api/assistant";
import { isIdCheckAccepted, verificationApi } from "@/lib/api/verification";
import { getApiError } from "@/lib/utils/apiError";
import { useAuthStore } from "@/lib/stores/auth.store";
import { useBookingStore } from "@/lib/stores/booking.store";
import { cn } from "@/lib/utils";
import { setAssistantEventSink } from "@/lib/voice/page-registry";
import { PAGE_TOOLS_VERSION, runPageTool } from "@/lib/voice/page-tools";
import { AssistantAvatar, type AvatarMood } from "./AssistantAvatar";

type Phase = "closed" | "consent" | "connecting" | "live" | "ended" | "error";
type AgentState = "listening" | "thinking" | "speaking" | "other";

interface Caption {
  id: string;
  who: "agent" | "me";
  text: string;
  final: boolean;
}

interface IdStep {
  name: string;
  status: "waiting" | "uploading" | "done" | "failed";
}

interface SentOrder {
  reference: string | null;
  trackUrl: string | null;
}

const MAX_CAPTIONS = 40;
/** The corner bubble that invites a first-time visitor is shown once per browser tab. */
const BUBBLE_SEEN_KEY = "curevie.voice.bubble";
const BUBBLE_MS = 7000;

/** Only links back to this site are shown (the worker builds them from PUBLIC_SITE_URL). */
function safeTrackUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value, window.location.origin);
    const ours = url.origin === window.location.origin || (url.protocol === "https:" && /(^|\.)curevie\.net$/.test(url.hostname));
    return ours ? url.toString() : null;
  } catch {
    return null;
  }
}

function errorKey(error: unknown) {
  const { code } = getApiError(error);
  if (code === "ASSISTANT_BUSY" || code === "TOO_MANY_SESSIONS" || code === "ASSISTANT_UNAVAILABLE") return code;
  if (isAxiosError(error) && error.response?.status === 429) return "TOO_MANY_SESSIONS";
  return "GENERIC";
}

export function VoiceAssistant() {
  const t = useTranslations("voice");
  const locale = useLocale() === "en" ? "en" : "ar";
  const isRtl = locale === "ar";
  const signedIn = useAuthStore((state) => state.isAuthenticated);
  const status = useVoiceAssistantStatus();
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("closed");
  const [error, setError] = useState<string>("GENERIC");
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [agentState, setAgentState] = useState<AgentState>("other");
  const [muted, setMuted] = useState(false);
  const [needsAudioTap, setNeedsAudioTap] = useState(false);
  const [idStep, setIdStep] = useState<IdStep | null>(null);
  const [order, setOrder] = useState<SentOrder | null>(null);
  // The whole conversation under the call bar; the bar alone shows only the last words.
  const [expanded, setExpanded] = useState(false);
  const [bubble, setBubble] = useState(false);

  // The livekit-client Room, loaded on demand so the page does not carry it until a call starts.
  const roomRef = useRef<import("livekit-client").Room | null>(null);
  const agentIdentityRef = useRef<string | null>(null);
  const audioBoxRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const captionsEndRef = useRef<HTMLDivElement | null>(null);

  const hangUp = useCallback(async () => {
    const room = roomRef.current;
    roomRef.current = null;
    setAssistantEventSink(null);
    if (room) await room.disconnect();
  }, []);

  // What the page tools need from this page: its router and the booking popup.
  const pageHostRef = useRef({ locale, navigate: (path: string) => router.push(path), openBooking: () => useBookingStore.getState().setBookVisitOpen(true) });
  pageHostRef.current = { locale, navigate: (path) => router.push(path), openBooking: () => useBookingStore.getState().setBookVisitOpen(true) };

  useEffect(() => () => void hangUp(), [hangUp]);

  useEffect(() => {
    captionsEndRef.current?.scrollIntoView({ block: "end" });
  }, [captions, expanded]);

  // Development only (dropped from production builds): run a page tool from the browser console without a call.
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return undefined;
    const target = window as unknown as { __curevieVoice?: unknown };
    target.__curevieVoice = { page: (request: Record<string, unknown>) => runPageTool(pageHostRef.current, request) };
    return () => {
      delete target.__curevieVoice;
    };
  }, []);

  // The booking popup keeps the top strip free for the call bar while a call is live (globals.css).
  const callOn = phase === "live";
  useEffect(() => {
    if (!callOn) return undefined;
    document.body.setAttribute("data-voice-live", "");
    return () => document.body.removeAttribute("data-voice-live");
  }, [callOn]);

  // A short invitation next to the avatar, once per tab.
  const available = Boolean(status.data?.available);
  useEffect(() => {
    if (!available || phase !== "closed") return undefined;
    try {
      if (window.sessionStorage.getItem(BUBBLE_SEEN_KEY)) return undefined;
      window.sessionStorage.setItem(BUBBLE_SEEN_KEY, "1");
    } catch {
      return undefined;
    }
    setBubble(true);
    const timer = window.setTimeout(() => setBubble(false), BUBBLE_MS);
    return () => window.clearTimeout(timer);
  }, [available, phase]);

  const upsertCaption = useCallback((caption: Caption) => {
    setCaptions((previous) => {
      const index = previous.findIndex((item) => item.id === caption.id);
      const next = index === -1 ? [...previous, caption] : previous.map((item, i) => (i === index ? caption : item));
      return next.slice(-MAX_CAPTIONS);
    });
  }, []);

  const startCall = useCallback(async () => {
    setPhase("connecting");
    setCaptions([]);
    setIdStep(null);
    setOrder(null);
    setMuted(false);
    setExpanded(false);
    // The booking popup's code loads now, so the assistant can open it at once.
    useBookingStore.getState().wantBookVisit();
    let micFailure: ((error: unknown) => string | undefined) | undefined;
    try {
      const ticket = await assistantApi.startSession({
        consent: true,
        page: window.location.pathname.slice(0, 200),
        language: locale,
        page_tools: PAGE_TOOLS_VERSION,
      });
      const { Room, RoomEvent, Track, MediaDeviceFailure } = await import("livekit-client");
      micFailure = MediaDeviceFailure.getFailure;
      const room = new Room({ adaptiveStream: false, dynacast: false });
      roomRef.current = room;

      const fromAgent = (identity: string) => {
        const participant = room.remoteParticipants.get(identity);
        return Boolean(participant?.isAgent);
      };

      room.registerRpcMethod("curevie.page", async (data: RpcInvocationData) => {
        if (!fromAgent(data.callerIdentity)) throw new Error("not allowed");
        let request: Record<string, unknown> = {};
        try {
          const parsed: unknown = JSON.parse(data.payload || "{}");
          if (parsed && typeof parsed === "object") request = parsed as Record<string, unknown>;
        } catch {
          request = {};
        }
        return JSON.stringify(await runPageTool(pageHostRef.current, request));
      });

      room.registerRpcMethod("curevie.open_id_camera", async (data: RpcInvocationData) => {
        if (!fromAgent(data.callerIdentity)) throw new Error("not allowed");
        agentIdentityRef.current = data.callerIdentity;
        let name = "";
        try {
          name = String(JSON.parse(data.payload || "{}").name || "").slice(0, 120);
        } catch {
          name = "";
        }
        setIdStep({ name, status: "waiting" });
        return "ok";
      });

      room.registerRpcMethod("curevie.show_order", async (data: RpcInvocationData) => {
        if (!fromAgent(data.callerIdentity)) throw new Error("not allowed");
        let payload: { reference?: unknown; track_url?: unknown } = {};
        try {
          payload = JSON.parse(data.payload || "{}");
        } catch {
          payload = {};
        }
        setOrder({
          reference: typeof payload.reference === "string" || typeof payload.reference === "number" ? String(payload.reference) : null,
          trackUrl: safeTrackUrl(payload.track_url),
        });
        return "ok";
      });

      room.registerTextStreamHandler("lk.transcription", (reader: TextStreamReader, participant) => {
        const attributes = reader.info.attributes || {};
        const id = attributes["lk.segment_id"] || reader.info.id;
        const who: Caption["who"] = participant.identity === room.localParticipant.identity ? "me" : "agent";
        void (async () => {
          let text = "";
          for await (const chunk of reader) {
            text += chunk;
            upsertCaption({ id, who, text, final: false });
          }
          // The stream ends with the segment (agent speech) or with the final transcript (the visitor).
          if (text.trim()) upsertCaption({ id, who, text, final: true });
        })();
      });

      room.on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
        if (track.kind !== Track.Kind.Audio) return;
        const element = track.attach();
        audioBoxRef.current?.appendChild(element);
      });
      room.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        track.detach().forEach((element) => element.remove());
      });
      room.on(RoomEvent.AudioPlaybackStatusChanged, () => setNeedsAudioTap(!room.canPlaybackAudio));
      room.on(RoomEvent.ParticipantAttributesChanged, (changed, participant) => {
        if (!participant.isAgent || !("lk.agent.state" in changed)) return;
        const state = changed["lk.agent.state"];
        setAgentState(state === "listening" || state === "thinking" || state === "speaking" ? state : "other");
      });
      room.on(RoomEvent.Disconnected, () => {
        roomRef.current = null;
        setAgentState("other");
        setPhase((current) => (current === "error" ? current : "ended"));
      });

      await room.connect(ticket.url, ticket.token);
      // What happens on screen (a code sent, the order sent…) is told to the worker while the call lasts.
      setAssistantEventSink((event) => {
        const agent = Array.from(room.remoteParticipants.values()).find((participant) => participant.isAgent);
        if (!agent || roomRef.current !== room) return;
        void room.localParticipant
          .performRpc({ destinationIdentity: agent.identity, method: "curevie.page_event", payload: JSON.stringify(event), responseTimeout: 8_000 })
          .catch(() => undefined);
      });
      // The tap on «موافق» is the user gesture browsers need before playing sound.
      await room.startAudio().catch(() => undefined);
      setNeedsAudioTap(!room.canPlaybackAudio);
      await room.localParticipant.setMicrophoneEnabled(true, { echoCancellation: true, noiseSuppression: true, autoGainControl: true });
      setPhase("live");
    } catch (err) {
      await hangUp();
      // getUserMedia rejects with a DOMException; match it by name (livekit's own check), not instanceof.
      const mic = micFailure?.(err);
      setError(mic === "PermissionDenied" ? "MIC_DENIED" : mic === "NotFound" || mic === "DeviceInUse" ? "MIC_MISSING" : errorKey(err));
      setPhase("error");
    }
  }, [hangUp, locale, upsertCaption]);

  const toggleMute = useCallback(async () => {
    const room = roomRef.current;
    if (!room) return;
    await room.localParticipant.setMicrophoneEnabled(muted);
    setMuted(!muted);
  }, [muted]);

  const onIdPhoto = useCallback(async (file: File | undefined) => {
    const room = roomRef.current;
    if (!file || !room || !idStep) return;
    setIdStep({ ...idStep, status: "uploading" });
    try {
      const upload = await verificationApi.uploadGuestIdDocument(file, idStep.name);
      if (!isIdCheckAccepted(upload.id_check)) {
        setIdStep({ ...idStep, status: "failed" });
        return;
      }
      const destination = agentIdentityRef.current;
      if (destination) {
        await room.localParticipant.performRpc({
          destinationIdentity: destination,
          method: "curevie.id_photo_done",
          payload: JSON.stringify({ token: upload.id_document_token }),
          responseTimeout: 15_000,
        });
      }
      setIdStep({ ...idStep, status: "done" });
    } catch {
      setIdStep({ ...idStep, status: "failed" });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }, [idStep]);

  const close = useCallback(async () => {
    await hangUp();
    setPhase("closed");
  }, [hangUp]);

  if (!available && phase === "closed") return null;

  const statusLine =
    phase === "connecting" ? t("connecting")
      : agentState === "speaking" ? t("state.speaking")
        : agentState === "thinking" ? t("state.thinking")
          : muted ? t("state.muted")
            : t("state.listening");
  const mood: AvatarMood =
    phase === "connecting" || agentState === "thinking" ? "thinking"
      : agentState === "speaking" ? "speaking"
        : phase === "live" && !muted ? "listening"
          : "idle";
  const lastCaption = captions[captions.length - 1];
  // Above the page's bottom bar on phones; opposite the reading side, like the old button.
  const corner = cn("bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] md:bottom-6", isRtl ? "left-4 md:left-6" : "right-4 md:right-6");

  const conversation = (
    <div className="space-y-3" aria-live="polite">
      {captions.length === 0 && phase === "live" && <p className="text-muted-foreground">{t("hint")}</p>}
      {captions.map((caption) => (
        <p
          key={caption.id}
          className={cn(
            "w-fit max-w-[90%] rounded-2xl px-3 py-2",
            caption.who === "agent" ? "bg-muted" : "ms-auto bg-primary/10",
            !caption.final && "opacity-80",
          )}
        >
          <span className="sr-only">{caption.who === "agent" ? t("who.agent") : t("who.me")}: </span>
          {caption.text}
        </p>
      ))}
      <div ref={captionsEndRef} />
    </div>
  );

  const idCard = idStep && phase === "live" && (
    <div className="mt-4 space-y-3 rounded-xl border-2 border-primary/40 p-4">
      <p className="font-semibold">{t("id.title")}</p>
      <p className="text-sm text-muted-foreground">{t("id.help")}</p>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(event) => void onIdPhoto(event.target.files?.[0])}
      />
      {idStep.status === "done" ? (
        <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-5 w-5" aria-hidden /> {t("id.done")}
        </p>
      ) : (
        <button
          type="button"
          disabled={idStep.status === "uploading"}
          onClick={() => fileRef.current?.click()}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary text-lg font-semibold text-primary-foreground disabled:opacity-60"
        >
          {idStep.status === "uploading" ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <Camera className="h-6 w-6" aria-hidden />}
          {idStep.status === "uploading" ? t("id.uploading") : idStep.status === "failed" ? t("id.retake") : t("id.take")}
        </button>
      )}
      {idStep.status === "failed" && <p className="text-sm text-red-600" role="alert">{t("id.failed")}</p>}
    </div>
  );

  const orderCard = order && (
    <div className="mt-4 space-y-2 rounded-xl border-2 border-emerald-500/50 bg-emerald-50 p-4 dark:bg-emerald-950/30">
      <p className="flex items-center gap-2 font-semibold">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden /> {t("order.sent")}
      </p>
      {order.reference && <p>{t("order.reference", { reference: order.reference })}</p>}
      {order.trackUrl && (
        <a href={order.trackUrl} className="inline-flex h-12 items-center rounded-xl bg-primary px-4 font-semibold text-primary-foreground">
          {t("order.track")}
        </a>
      )}
    </div>
  );

  return (
    <>
      {phase === "closed" ? (
        <div data-voice-assistant className={cn("fixed z-[140]", corner)}>
          <button
            type="button"
            onClick={() => {
              setBubble(false);
              setPhase("consent");
            }}
            onMouseEnter={() => setBubble(true)}
            onMouseLeave={() => setBubble(false)}
            onFocus={() => setBubble(true)}
            onBlur={() => setBubble(false)}
            aria-label={t("open")}
            className="group relative flex rounded-full transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
          >
            <AssistantAvatar size={60} />
            {/* Ready to talk. */}
            <span aria-hidden className="absolute bottom-0.5 end-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-emerald-500" />
          </button>
          {bubble ? (
            <span
              aria-hidden
              // Floats above the avatar, so the avatar itself never moves.
              className={cn(
                "assistant-bubble pointer-events-none absolute bottom-full mb-2 w-max max-w-[12rem] rounded-2xl bg-background px-3 py-2 text-sm font-semibold leading-5 text-foreground shadow-lg ring-1 ring-black/5",
                isRtl ? "left-0 rounded-bl-sm" : "right-0 rounded-br-sm",
              )}
            >
              {t("bubble")}
            </span>
          ) : null}
        </div>
      ) : phase === "live" ? (
        <section
          data-voice-assistant
          role="dialog"
          aria-modal="false"
          aria-label={t("title")}
          // Stays usable while the booking popup (a modal that blocks the rest of the page) is open.
          style={{ pointerEvents: "auto" }}
          className={cn(
            // Above the booking popup and its dimmed backdrop (ui/dialog.tsx: z-200 and z-210).
            "fixed z-[220] flex overflow-hidden rounded-2xl border bg-background/95 shadow-2xl backdrop-blur",
            // Always at the top during a call: the buttons a caller is told to tap (next, send) sit at the bottom of
            // the booking popup and of the order page, and the bar must never cover them.
            "inset-x-2 top-[calc(env(safe-area-inset-top)+0.5rem)] mx-auto max-w-md flex-col",
          )}
        >
          <div className="flex items-center gap-2 px-3 py-2">
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-label={expanded ? t("collapse") : t("expand")}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <AssistantAvatar mood={mood} size={46} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground" role="status">
                  {statusLine}
                  <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", expanded && "rotate-180")} aria-hidden />
                </span>
                <span className="line-clamp-2 text-sm leading-5">{lastCaption?.text || t("hint")}</span>
              </span>
            </button>
            <button
              type="button"
              onClick={() => void toggleMute()}
              aria-pressed={muted}
              aria-label={muted ? t("unmute") : t("mute")}
              className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full border", muted && "border-amber-500 bg-amber-50 text-amber-700")}
            >
              {muted ? <MicOff className="h-5 w-5" aria-hidden /> : <Mic className="h-5 w-5" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => void hangUp()}
              aria-label={t("hangUp")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-600 text-white"
            >
              <PhoneOff className="h-5 w-5" aria-hidden />
            </button>
          </div>
          {needsAudioTap && (
            <div className="px-3 pb-2">
              <button
                type="button"
                onClick={() => void roomRef.current?.startAudio().then(() => setNeedsAudioTap(false))}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary font-semibold"
              >
                <Volume2 className="h-5 w-5" aria-hidden /> {t("tapForSound")}
              </button>
            </div>
          )}
          {/* The steps only this panel can show (orders taken by voice) are always in view, never under the
              conversation: a caller told to "tap the button on your screen" must see the button. */}
          {(idCard || orderCard) && (
            <div className="max-h-[50vh] overflow-y-auto px-3 pb-3 text-base leading-relaxed [&>div]:mt-1">
              {idCard}
              {orderCard}
            </div>
          )}
          {expanded && (
            <div className="max-h-[38vh] overflow-y-auto border-t px-3 py-3 text-base leading-relaxed">
              {conversation}
            </div>
          )}
        </section>
      ) : (
        <section
          data-voice-assistant
          role="dialog"
          aria-modal="false"
          aria-label={t("title")}
          style={{ pointerEvents: "auto" }}
          className={cn(
            "fixed z-[150] flex max-h-[min(80vh,640px)] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl",
            corner,
          )}
        >
          <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex items-center gap-3">
              <AssistantAvatar mood={mood} size={40} />
              <h2 className="text-lg font-bold">{t("title")}</h2>
            </div>
            <button
              type="button"
              onClick={() => void close()}
              aria-label={t("close")}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-4 py-4 text-base leading-relaxed">
            {phase === "consent" && (
              <div className="space-y-4">
                <p>{t("consent.text")}</p>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => void startCall()}
                    className="h-14 rounded-xl bg-primary text-lg font-semibold text-primary-foreground"
                  >
                    {t("consent.agree")}
                  </button>
                  <Link
                    href={signedIn ? `/${locale}/chat` : `/${locale}/contact`}
                    onClick={() => setPhase("closed")}
                    className="flex h-12 items-center justify-center rounded-xl border text-base font-medium"
                  >
                    {t("consent.staff")}
                  </Link>
                </div>
              </div>
            )}

            {phase === "connecting" && (
              <p className="flex items-center gap-2" role="status">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> {t("connecting")}
              </p>
            )}

            {phase === "ended" && (
              <>
                {conversation}
                {orderCard}
                {!order && <p className="mt-4 text-muted-foreground">{t("ended")}</p>}
              </>
            )}

            {phase === "error" && (
              <div className="space-y-3" role="alert">
                <p>{t(`errors.${error}`)}</p>
                <Link href={signedIn ? `/${locale}/chat` : `/${locale}/contact`} className="underline">
                  {t("consent.staff")}
                </Link>
              </div>
            )}
          </div>

          {(phase === "ended" || phase === "error") && (
            <footer className="border-t px-4 py-3">
              <button
                type="button"
                onClick={() => setPhase("consent")}
                className="h-12 w-full rounded-xl border text-base font-medium"
              >
                {t("again")}
              </button>
            </footer>
          )}
        </section>
      )}
      <div ref={audioBoxRef} className="hidden" aria-hidden />
    </>
  );
}
