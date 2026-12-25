"use client";

import { useEffect, useRef } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";

export interface MapPoint {
  lat: number;
  lng: number;
}

/** Centre of Amman: where the map opens when there is no point yet. */
const AMMAN: MapPoint = { lat: 31.957, lng: 35.905 };
const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>';

const round = (value: number) => Math.round(value * 1e6) / 1e6;

interface LocationMapProps {
  point: MapPoint | null;
  onChange: (point: MapPoint) => void;
  /** Accessible name of the pin. */
  pinLabel: string;
  className?: string;
}

/**
 * A small map with one pin the visitor can drag, or drop by tapping the map. The map library touches `window`,
 * so it is loaded in the browser only.
 */
export function LocationMap({ point, onChange, pinLabel, className }: LocationMapProps) {
  const holder = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const leaflet = useRef<typeof import("leaflet") | null>(null);
  const latest = useRef({ point, onChange, pinLabel });
  latest.current = { point, onChange, pinLabel };

  const place = (next: MapPoint | null, pan: boolean) => {
    const L = leaflet.current;
    if (!L || !map.current) return;
    if (!next) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    if (!marker.current) {
      marker.current = L.marker([next.lat, next.lng], {
        draggable: true,
        autoPan: true,
        title: latest.current.pinLabel,
        alt: latest.current.pinLabel,
        icon: L.divIcon({ className: "location-pin", html: "<span></span>", iconSize: [30, 30], iconAnchor: [15, 28] }),
      }).addTo(map.current);
      marker.current.on("dragend", () => {
        const at = marker.current?.getLatLng();
        if (at) latest.current.onChange({ lat: round(at.lat), lng: round(at.lng) });
      });
    } else {
      marker.current.setLatLng([next.lat, next.lng]);
    }
    if (pan) map.current.setView([next.lat, next.lng], Math.max(map.current.getZoom(), 15), { animate: true });
  };

  useEffect(() => {
    let alive = true;
    let observer: ResizeObserver | null = null;
    void import("leaflet").then((module) => {
      if (!alive || !holder.current || map.current) return;
      const L = module.default ?? module;
      leaflet.current = L;
      const start = latest.current.point;
      const created = L.map(holder.current, {
        center: start ? [start.lat, start.lng] : [AMMAN.lat, AMMAN.lng],
        zoom: start ? 15 : 11,
        minZoom: 8,
        maxZoom: 18,
        attributionControl: true,
      });
      created.attributionControl.setPrefix(false);
      L.tileLayer(TILE_URL, { attribution: ATTRIBUTION }).addTo(created);
      created.on("click", (event) => {
        latest.current.onChange({ lat: round(event.latlng.lat), lng: round(event.latlng.lng) });
      });
      map.current = created;
      place(start, false);
      // The dialog animates in: the map must measure itself again once it has its real size.
      observer = new ResizeObserver(() => created.invalidateSize({ pan: false }));
      observer.observe(holder.current);
    });
    return () => {
      alive = false;
      observer?.disconnect();
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const current = marker.current?.getLatLng();
    const moved = !point || !current || Math.abs(current.lat - point.lat) > 1e-7 || Math.abs(current.lng - point.lng) > 1e-7;
    if (moved) place(point, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [point?.lat, point?.lng]);

  return <div ref={holder} dir="ltr" className={className} />;
}
