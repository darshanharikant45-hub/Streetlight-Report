"use client";
import dynamic from "next/dynamic";
const InnerMap = dynamic(() => import("@/components/report-map-inner"), {
  ssr: false,
  loading: () => <div className="map-loading">Loading map…</div>,
});
export function ReportMap({
  latitude,
  longitude,
}: {
  latitude: number;
  longitude: number;
}) {
  return <InnerMap latitude={latitude} longitude={longitude} />;
}
