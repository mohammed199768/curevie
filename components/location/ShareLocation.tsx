"use client";

import { useRef, useState } from "react";
import { Check, Loader2, LocateFixed, MapPin, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { LocationMap, type MapPoint } from "./LocationMap";

const round = (value: number) => Math.round(value * 1e6) / 1e6;

interface ShareLocationProps {
  value: MapPoint | null;
  onChange: (point: MapPoint | null) => void;
  /** Replaces the default "optional" line (forms where the point can stand in for the typed address). */
  hint?: string;
  className?: string;
}

/**
 * Optional "share my location" under the visit address: the device's location with one tap, or a pin dropped on a
 * small map; the point can be moved or removed. The typed address stays what the order needs; the point only helps
 * the team reach the visitor.
 */
export function ShareLocation({ value, onChange, hint, className }: ShareLocationProps) {
  const t = useTranslations("shareLocation");
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState<"denied" | "unavailable" | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const request = useRef(0);

  const locate = () => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setNote("unavailable");
      setMapOpen(true);
      return;
    }
    const id = ++request.current;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (id !== request.current) return;
        setLocating(false);
        setNote(null);
        onChange({ lat: round(position.coords.latitude), lng: round(position.coords.longitude) });
      },
      (error) => {
        if (id !== request.current) return;
        setLocating(false);
        setNote(error.code === error.PERMISSION_DENIED ? "denied" : "unavailable");
        // The visitor can still mark the place by hand.
        setMapOpen(true);
      },
      { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
    );
  };

  /* A pin placed by hand answers the "could not find you" note: it is no longer needed. */
  const placeByHand = (point: MapPoint) => {
    request.current += 1;
    setLocating(false);
    setNote(null);
    onChange(point);
  };

  const remove = () => {
    request.current += 1;
    setLocating(false);
    setNote(null);
    onChange(null);
  };

  const pill =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-[14px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86ab62] disabled:opacity-60";

  return (
    <div className={cn("space-y-2", className)} data-share-location>
      <div className="flex flex-wrap items-center gap-2">
        {value ? (
          <span role="status" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#e8f3df] px-4 text-[14px] font-semibold text-[#2f5d2a] dark:bg-emerald-500/15 dark:text-emerald-100">
            <Check className="h-4 w-4" />
            {t("shared")}
          </span>
        ) : (
          <button type="button" onClick={locate} disabled={locating} className={cn(pill, "border-[#86ab62] bg-card text-[#2f5d2a] hover:bg-[#f1f7ec] dark:text-emerald-100 dark:hover:bg-emerald-500/10")}>
            {locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
            {locating ? t("locating") : t("share")}
          </button>
        )}
        <button
          type="button"
          onClick={() => setMapOpen((open) => !open)}
          aria-expanded={mapOpen}
          className={cn(pill, "border-[#dbe6e0] bg-card text-foreground hover:bg-accent dark:border-border")}
        >
          <MapPin className="h-4 w-4" />
          {mapOpen ? t("hideMap") : value ? t("adjustOnMap") : t("pickOnMap")}
        </button>
        {value ? (
          <button type="button" onClick={remove} className={cn(pill, "border-transparent text-muted-foreground hover:bg-accent")}>
            <X className="h-4 w-4" />
            {t("remove")}
          </button>
        ) : null}
      </div>

      {note ? (
        <p role="status" className="rounded-2xl bg-amber-50 px-4 py-2 text-[13px] font-medium text-amber-900 dark:bg-amber-500/15 dark:text-amber-100">
          {note === "denied" ? t("denied") : t("unavailable")}
        </p>
      ) : null}

      {mapOpen ? (
        <div className="space-y-1.5">
          <LocationMap point={value} onChange={placeByHand} pinLabel={t("pinLabel")} className="h-52 w-full overflow-hidden rounded-2xl border border-[#dbe6e0] dark:border-border" />
          <p className="px-1 text-[13px] text-muted-foreground">{value ? t("mapHintMove") : t("mapHintEmpty")}</p>
        </div>
      ) : (
        <p className="px-1 text-[13px] text-muted-foreground">{hint ?? t("hint")}</p>
      )}
    </div>
  );
}
