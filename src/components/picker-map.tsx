"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";

type Point = [number, number];
const pin = L.divIcon({
  className: "",
  html: '<div style="width:22px;height:22px;background:#0c776f;border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px #17374366"></div>',
  iconSize: [22, 22], iconAnchor: [11, 22],
});
function MapControls({ focus, onPick }: { focus: Point | null; onPick: (p: Point) => void }) {
  const map = useMapEvents({ click(e) { onPick([e.latlng.lat, e.latlng.lng]); } });
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  useEffect(() => {
    if (focus) map.setView(focus, Math.max(map.getZoom(), 16));
  }, [map, focus]);
  return null;
}
export default function PickerMap({ point, focus, onPick }: {
  point: Point | null; focus: Point | null; onPick: (p: Point) => void;
}) {
  const marker = useRef<L.Marker>(null);
  const events = useMemo(() => ({
    dragend() {
      const p = marker.current?.getLatLng();
      if (p) onPick([p.lat, p.lng]);
    },
  }), [onPick]);
  return (
    <MapContainer center={[12.9141, 74.856]} zoom={12} className="map-picker"
      aria-label="Select a streetlight location on the map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MapControls focus={focus} onPick={onPick} />
      {point && <Marker ref={marker} position={point} icon={pin} draggable eventHandlers={events} />}
    </MapContainer>
  );
}
