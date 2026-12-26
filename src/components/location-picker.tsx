"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";

type Point = [number, number];
const PickerMap = dynamic(() => import("./picker-map"), {
  ssr: false,
  loading: () => <div className="map-loading">Loading map…</div>,
});

export function LocationPicker() {
  const [point, setPoint] = useState<Point | null>(null);
  const [focus, setFocus] = useState<Point | null>(null);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [message, setMessage] = useState("");
  const [locating, setLocating] = useState(false);
  const watch = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const best = useRef<GeolocationPosition | null>(null);

  function stopWatching() {
    if (watch.current !== null) navigator.geolocation.clearWatch(watch.current);
    if (timer.current !== null) clearTimeout(timer.current);
    watch.current = null;
    timer.current = null;
  }
  useEffect(() => () => stopWatching(), []);

  function choose(next: Point) {
    stopWatching();
    setLocating(false);
    setPoint(next);
    setLat(String(next[0]));
    setLng(String(next[1]));
    setMessage("");
  }
  function locate() {
    if (!window.isSecureContext || !navigator.geolocation) {
      setMessage("Location requires HTTPS or localhost and browser permission. You can also place the pin on the map.");
      return;
    }
    setLocating(true);
    setMessage("");
    stopWatching();
    best.current = null;
    function finish() {
      stopWatching();
      setLocating(false);
      if (!best.current) {
        setMessage("No location was received. Check browser location permissions or place the pin manually.");
        return;
      }
      const { latitude, longitude, accuracy } = best.current.coords;
      const next: Point = [latitude, longitude];
      choose(next);
      setFocus(next);
      setMessage(`Estimated accuracy ±${Math.round(accuracy)} m. Drag the pin to the streetlight to confirm its position.`);
    }
    watch.current = navigator.geolocation.watchPosition(
      (position) => {
        if (!best.current || position.coords.accuracy < best.current.coords.accuracy)
          best.current = position;
        if (position.coords.accuracy <= 20) finish();
      },
      (error) => {
        if (error.code === 1) {
          stopWatching();
          setLocating(false);
          setMessage("Location permission was denied. Allow location in your browser settings or select the map pin manually.");
        }
      },
      { enableHighAccuracy: true, timeout: 30000, maximumAge: 0 },
    );
    timer.current = setTimeout(finish, 30000);
  }
  function editCoordinates(a: string, b: string) {
    stopWatching();
    setLocating(false);
    setLat(a);
    setLng(b);
    setMessage("");
    const x = Number(a), y = Number(b);
    setPoint(a.trim() && b.trim() && Number.isFinite(x) && Number.isFinite(y)
      && Math.abs(x) <= 90 && Math.abs(y) <= 180 ? [x, y] : null);
  }
  return (
    <div>
      <div className="map-actions">
        <button type="button" className="btn btn-outline" onClick={locate} disabled={locating}>
          <LocateFixed size={16} /> {locating ? "Finding location…" : "Use my current location"}
        </button>
      </div>
      <p className="form-help">Click the map to place a pin. Drag the pin to adjust its position.</p>
      <PickerMap point={point} focus={focus} onPick={choose} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="latitude">Latitude</label>
          <input id="latitude" name="latitude" type="number" step="any" min={-90} max={90}
            required value={lat} onChange={e => editCoordinates(e.target.value, lng)}
            onBlur={() => point && setFocus(point)} placeholder="e.g. 12.9141" />
        </div>
        <div className="field" style={{ margin: 0 }}>
          <label htmlFor="longitude">Longitude</label>
          <input id="longitude" name="longitude" type="number" step="any" min={-180} max={180}
            required value={lng} onChange={e => editCoordinates(lat, e.target.value)}
            onBlur={() => point && setFocus(point)} placeholder="e.g. 74.8560" />
        </div>
      </div>
      <div className="map-hint" aria-live="polite">
        {message || (point ? `Location selected: ${point[0].toFixed(6)}, ${point[1].toFixed(6)}`
          : "Select a location before submitting.")}
      </div>
    </div>
  );
}
