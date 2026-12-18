import Link from "next/link";
import { MapPin } from "lucide-react";
import Image from "next/image";
import type { ReportStatus } from "@prisma/client";
export function StatusBadge({ status }: { status: ReportStatus }) {
  const labels = {
    PENDING: "Pending",
    IN_PROGRESS: "In progress",
    RESOLVED: "Resolved",
  };
  return (
    <span className={`badge status-${status.toLowerCase()}`}>
      <span aria-hidden="true">●</span>
      {labels[status]}
    </span>
  );
}
export function CitizenReportCard({
  report,
}: {
  report: {
    id: string;
    reference: string;
    description: string;
    photoPath: string;
    landmark: string | null;
    latitude: number;
    longitude: number;
    status: ReportStatus;
    createdAt: Date;
  };
}) {
  const stage =
    report.status === "PENDING" ? 0 : report.status === "IN_PROGRESS" ? 1 : 2;
  return (
    <article className="report-card">
      <Image
        className="report-photo"
        src={report.photoPath}
        alt="Photo submitted with this streetlight report"
        width={340}
        height={246}
        unoptimized
      />
      <div>
        <span className="reference">
          {report.reference} ·{" "}
          {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
            report.createdAt,
          )}
        </span>
        <h3>
          <Link href={`/reports/${report.id}`} className="table-link">
            {report.description.slice(0, 75)}
            {report.description.length > 75 ? "…" : ""}
          </Link>
        </h3>
        <p>
          <MapPin size={13} style={{ verticalAlign: "-2px" }} />{" "}
          {report.landmark ||
            `${report.latitude.toFixed(4)}, ${report.longitude.toFixed(4)}`}
        </p>
        <div
          className="timeline"
          aria-label={`Status timeline: ${["Pending", "In progress", "Resolved"].slice(0, stage + 1).join(", ")}`}
        >
          <span className={`timeline-step ${stage >= 0 ? "active" : ""}`} />
          <span className={`timeline-step ${stage >= 1 ? "active" : ""}`} />
          <span className={`timeline-step ${stage >= 2 ? "active" : ""}`} />
        </div>
        <div className="timeline-labels">
          <span>Received</span>
          <span>In progress</span>
          <span>Resolved</span>
        </div>
      </div>
      <div className="report-right">
        <StatusBadge status={report.status} />
      </div>
    </article>
  );
}
