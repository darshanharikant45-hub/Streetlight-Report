"use client";
import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
const pin = L.divIcon({
  className: "",
  html: '<div style="width:22px;height:22px;background:#0c776f;border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 8px #17374366"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
});
function ClickHandler({
  onPick,
}: {
  onPick: (point: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      onPick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}
function Viewport({ point }: { point: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.setView(point, 16);
  }, [map, point]);
  return null;
}
export default function PickerMap({
  point,
  onPick,
}: {
  point: [number, number] | null;
  onPick: (point: [number, number]) => void;
}) {
  const center: [number, number] = point ?? [12.9141, 74.856];
  return (
    <MapContainer
      center={center}
      zoom={point ? 16 : 12}
      scrollWheelZoom
      className="map-picker"
      aria-label="Select a streetlight location on the map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onPick={onPick} />
      <Viewport point={point} />
      {point && <Marker position={point} icon={pin} />}
    </MapContainer>
  );
}
