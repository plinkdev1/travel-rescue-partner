import React, { useEffect, useRef } from "react";
import type { MapViewProps } from "./MapView";

declare global {
  interface Window {
    L?: any;
  }
}

function pin(color: string, kind?: string): string {
  const glyph =
    kind === "agent"
      ? `<path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm0 1c-3 0-6 1.5-6 4v1h12v-1c0-2.5-3-4-6-4z" fill="#fff"/>`
      : `<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z" fill="#fff"/>`;
  return `<div style="width:38px;height:38px;border-radius:999px;background:${color};border:2px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(22,22,26,.3)"><svg width="20" height="20" viewBox="0 0 24 24">${glyph}</svg></div>`;
}

export default function MapView({ center, zoom = 14, markers, tint = "#4F46E5" }: MapViewProps) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const layerRef = useRef<any>(null);

  useEffect(() => {
    let cancelled = false;
    function init() {
      const L = window.L;
      if (!L || !elRef.current) {
        if (!cancelled) setTimeout(init, 80);
        return;
      }
      if (mapRef.current) return;
      const map = L.map(elRef.current, { zoomControl: false, attributionControl: true }).setView([center.lat, center.lng], zoom);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
      draw();
      setTimeout(() => map.invalidateSize(), 250);
      setTimeout(() => map.invalidateSize(), 1200);
    }
    init();
    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mapRef.current) mapRef.current.setView([center.lat, center.lng], zoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center.lat, center.lng, zoom]);

  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers, tint]);

  function draw() {
    const L = window.L;
    const layer = layerRef.current;
    if (!L || !layer) return;
    layer.clearLayers();
    for (const m of markers) {
      const icon = L.divIcon({ html: pin(m.color ?? tint, m.kind), className: "", iconSize: [38, 38], iconAnchor: [19, 19] });
      L.marker([m.lat, m.lng], { icon }).addTo(layer);
    }
  }

  return <div ref={elRef} style={{ width: "100%", height: "100%" }} />;
}
