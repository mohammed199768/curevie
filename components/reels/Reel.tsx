"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** The short vertical videos shipped with the site (public/videos): 720p H.264, about 1 MB each. */
export const REELS = {
  howToOrder: { src: "/videos/how-to-order.mp4", poster: "/videos/how-to-order.jpg", seconds: 25 },
  aboutStory: { src: "/videos/about-story.mp4", poster: "/videos/about-story.jpg", seconds: 30 },
  aboutClarity: { src: "/videos/about-clarity.mp4", poster: "/videos/about-clarity.jpg", seconds: 25 },
  aboutCare: { src: "/videos/about-care.mp4", poster: "/videos/about-care.jpg", seconds: 21 },
  aboutServices: { src: "/videos/about-services.mp4", poster: "/videos/about-services.jpg", seconds: 20 },
} as const;

export type ReelKey = keyof typeof REELS;

/**
 * The player: a vertical video in a rounded phone-like frame over a dark backdrop, with a progress line, sound
 * and close buttons, tap to pause and "watch again" at the end. The video element exists only while the dialog
 * is open, so the file is never requested before the visitor asks for it.
 */
function ReelDialog({ reel, title, open, onOpenChange }: { reel: ReelKey; title: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useTranslations("reels");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const { src, poster } = REELS[reel];

  // Start with sound; a browser that refuses sound without a direct tap gets the same video muted.
  useEffect(() => {
    if (!open) return undefined;
    setEnded(false);
    setProgress(0);
    setMuted(false);
    const frame = window.requestAnimationFrame(() => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = false;
      video.play().catch(() => {
        video.muted = true;
        setMuted(true);
        video.play().catch(() => setPlaying(false));
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.ended) {
      video.currentTime = 0;
      setEnded(false);
    }
    if (video.paused) void video.play().catch(() => undefined);
    else video.pause();
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const control =
    "flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bdd49f]";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[200] bg-[#061a17]/90 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-1/2 z-[201] aspect-[9/16] h-[min(88dvh,calc((100vw-1.5rem)*16/9))] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[1.75rem] bg-[#0b1e19] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)] outline-none ring-1 ring-white/15 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          <DialogPrimitive.Title className="sr-only">{title}</DialogPrimitive.Title>
          {open ? (
            // The films carry their own Arabic captions, so no separate track is needed.
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              playsInline
              preload="auto"
              onClick={toggle}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => {
                setEnded(true);
                setPlaying(false);
              }}
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (video.duration) setProgress(Math.min(1, video.currentTime / video.duration));
              }}
              className="h-full w-full cursor-pointer bg-[#0b1e19] object-cover"
            />
          ) : null}

          <div dir="ltr" className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/55 to-transparent px-4 pb-10 pt-3">
            <div className="h-1 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-[#bdd49f] transition-[width] duration-200 ease-linear" style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="pointer-events-auto mt-3 flex items-center justify-between">
              <button type="button" onClick={toggleSound} className={control} aria-label={muted ? t("unmute") : t("mute")}>
                {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <DialogPrimitive.Close className={control} aria-label={t("close")}>
                <X className="h-5 w-5" />
              </DialogPrimitive.Close>
            </div>
          </div>

          {!playing ? (
            <button
              type="button"
              onClick={toggle}
              aria-label={ended ? t("replay") : t("play")}
              className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#104d49] shadow-lg transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bdd49f]"
            >
              {ended ? <RotateCcw className="h-7 w-7" /> : <Play className="h-7 w-7 translate-x-0.5" />}
            </button>
          ) : null}

          {muted && playing ? (
            <button
              type="button"
              onClick={toggleSound}
              className="absolute inset-x-0 bottom-5 mx-auto flex w-max items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-[13.5px] font-semibold text-[#104d49] shadow-lg"
            >
              <Volume2 className="h-4 w-4" />
              {t("tapForSound")}
            </button>
          ) : null}
          {playing && !muted ? <Pause className="sr-only" aria-hidden="true" /> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/**
 * The button that opens a reel: a round thumbnail inside a brand-coloured ring (the way a story or reel is shown)
 * with a label next to it. `tone="dark"` is for dark surfaces.
 */
export function ReelTrigger({
  reel,
  label,
  hint,
  tone = "light",
  className,
}: {
  reel: ReelKey;
  label: string;
  /** Small second line, for example the length. */
  hint?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { poster } = REELS[reel];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          "group inline-flex min-h-14 items-center gap-3 rounded-full py-1.5 pe-5 ps-1.5 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86ab62] focus-visible:ring-offset-2",
          tone === "dark"
            ? "border border-white/15 bg-white/10 text-white hover:bg-white/15"
            : "border border-[#104d49]/12 bg-white/90 text-[#104d49] shadow-[0_10px_30px_-18px_rgba(16,77,73,0.45)] hover:bg-white",
          className,
        )}
      >
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[conic-gradient(from_210deg,#86ab62,#104d49,#bdd49f,#5a7a50,#86ab62)] p-[2.5px] transition group-hover:scale-105">
          <span className="relative block h-full w-full overflow-hidden rounded-full border-2 border-white bg-[#104d49]">
            {/* eslint-disable-next-line @next/next/no-img-element -- a 22 KB poster, loaded lazily; images are served as they are on this site */}
            <img src={poster} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_62%]" />
            <span className="absolute inset-0 flex items-center justify-center bg-[#0b3f3b]/35">
              <Play className="h-4 w-4 translate-x-px fill-white text-white" />
            </span>
          </span>
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold leading-5">{label}</span>
          {hint ? (
            <span className={cn("mt-0.5 block text-[12.5px] leading-4", tone === "dark" ? "text-white/70" : "text-[#617672]")}>{hint}</span>
          ) : null}
        </span>
      </button>
      <ReelDialog reel={reel} title={label} open={open} onOpenChange={setOpen} />
    </>
  );
}
