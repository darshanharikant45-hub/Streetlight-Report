"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { LocateFixed } from "lucide-react";
const defaultPoint: [number, number] = [12.9141, 74.856];
const PickerMap = dynamic(() => import("./picker-map"), {
  ssr: false,
  loading: () => <div className="map-loading">Loading map…</div>,
});
export function LocationPicker() {
  const [point, setPoint] = useState<[number, number] | null>(defaultPoint);
  const [lat, setLat] = useState(String(defaultPoint[0]));
  const [lng, setLng] = useState(String(defaultPoint[1]));
  const [error, setError] = useState("");
  function choose(next: [number, number]) {
    setPoint(next);
    setLat(String(next[0]));
    setLng(String(next[1]));
  }
  function locate() {
    setError("");
    if (!navigator.geolocation) {
      setError(
        "Location isn’t available in this browser. Select the spot on the map instead.",
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => choose([p.coords.latitude, p.coords.longitude]),
      () =>
        setError(
          "We couldn’t get your location. You can still select it on the map.",
        ),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }
  function changeLat(value: string) {
    setLat(value);
    const n = Number(value);
    if (value && Number.isFinite(n) && lng) setPoint([n, Number(lng)]);
    else setPoint(null);
  }
  function changeLng(value: string) {
    setLng(value);
    const n = Number(value);
    if (value && Number.isFinite(n) && lat) setPoint([Number(lat), n]);
    else setPoint(null);
  }
  return (
    <div>
      <div className="map-actions">
        <button type="button" className="btn btn-outline" onClick={locate}>
          <LocateFixed size={16} /> Use my current location
        </button>
      </div>
      <PickerMap point={point} onPick={choose} />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 10,
          marginTop: 12,
        }}
      >
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="latitude">Latitude</label>
          <input
            id="latitude"
            name="latitude"
            type="number"
            step="any"
            min={-90}
            max={90}
            required
            value={lat}
            onChange={(e) => changeLat(e.target.value)}
            placeholder="e.g. 12.9141"
          />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="longitude">Longitude</label>
          <input
            id="longitude"
            name="longitude"
            type="number"
            step="any"
            min={-180}
            max={180}
            required
            value={lng}
            onChange={(e) => changeLng(e.target.value)}
            placeholder="e.g. 74.8560"
          />
        </div>
      </div>
      <div className="map-hint" aria-live="polite">
        {error ||
          (point
            ? `Location selected: ${point[0].toFixed(5)}, ${point[1].toFixed(5)}`
            : "Tap or click the map, enter coordinates, or use your current location.")}
      </div>
    </div>
  );
}
