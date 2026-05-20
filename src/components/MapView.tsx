import { useEffect, useRef, useState } from "react";
import { CITIES, cityById } from "@/data/transit";
import type { Journey } from "@/lib/planner";
import { routeCoords } from "@/lib/planner";

type Props = {
  journey: Journey | null;
  highlightedCity?: string | null;
};

export function MapView({ journey, highlightedCity }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  // Init only in browser (avoid SSR `window is not defined`)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (cancelled || !containerRef.current) return;
      LRef.current = L;

      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: true,
      }).setView([40.72, -73.97], 12);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
        maxZoom: 19,
      }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;

      CITIES.forEach((c) => {
        L.circleMarker(c.coords, {
          radius: 4,
          color: "rgba(115,255,184,0.45)",
          weight: 1,
          fillColor: "rgba(45,212,168,0.35)",
          fillOpacity: 0.7,
        })
          .bindTooltip(c.name, { direction: "top" })
          .addTo(map);
      });

      setReady(true);
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw route
  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();
    if (!journey) return;

    const coords = routeCoords(journey.legs);
    if (coords.length === 0) return;

    // Per-leg colored polylines
    journey.legs.forEach((leg) => {
      const a = cityById(leg.from).coords;
      const b = cityById(leg.to).coords;
      L.polyline([a, b], {
        color: leg.color,
        weight: 7,
        opacity: 0.25,
        lineCap: "round",
      }).addTo(layer);
      L.polyline([a, b], {
        color: leg.color,
        weight: 3.5,
        opacity: 1,
        lineCap: "round",
        dashArray: leg.mode === "walk" ? "2 6" : undefined,
      }).addTo(layer);
    });

    // Stop markers
    const stopIds = [journey.legs[0].from, ...journey.legs.map((l) => l.to)];
    stopIds.forEach((id, i) => {
      const c = cityById(id);
      const isEnd = i === 0 || i === stopIds.length - 1;
      L.circleMarker(c.coords, {
        radius: isEnd ? 9 : 6,
        color: "#73ffb8",
        weight: 2,
        fillColor: "#0d1b2a",
        fillOpacity: 1,
      })
        .bindTooltip(`${i + 1}. ${c.name}`, {
          permanent: true,
          direction: "right",
          className: "transit-tip",
        })
        .addTo(layer);
    });

    map.fitBounds(L.latLngBounds(coords).pad(0.25));
  }, [journey, ready]);

  useEffect(() => {
    const L = LRef.current;
    if (!ready || !L || !highlightedCity || !mapRef.current) return;
    const c = cityById(highlightedCity);
    mapRef.current.flyTo(c.coords, 14, { duration: 0.8 });
  }, [highlightedCity, ready]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="absolute inset-0" />
      <style>{`
        .transit-tip {
          background: rgba(13,27,42,0.9);
          border: 1px solid rgba(115,255,184,0.4);
          color: #73ffb8;
          font-family: var(--font-display);
          font-size: 11px;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 2px 6px;
          border-radius: 4px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        }
        .transit-tip::before { display: none; }
      `}</style>
    </div>
  );
}
