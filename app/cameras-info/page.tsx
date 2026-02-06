"use client";

import Link from "next/link";
import { useAlerts } from "@/lib/alerts-context";
import { CAMERAS } from "@/lib/types";

export default function CamerasInfoPage() {
  const { alerts } = useAlerts();

  const getStatus = (cameraId: string) => {
    const hasAlert = alerts.some(
      (a) => a.cameraId === cameraId && (a.status === "CREATED" || a.status === "ACKNOWLEDGED")
    );
    return hasAlert ? "Alert" : "Active";
  };

  const getStatusLabel = (cameraId: string) => {
    return getStatus(cameraId) === "Active" ? "Monitoring" : "Alert";
  };

  return (
    <div className="cameras-page">
      <header className="cameras-header">
        <div>
          <h1>Camera Management</h1>
          <p>CONFIGURE & MONITOR CAMERA FEEDS</p>
        </div>
        <div className="cameras-total-card">
          <span className="cameras-total-value">{CAMERAS.length}</span>
          <span className="cameras-total-label">TOTAL CAMERAS</span>
        </div>
      </header>

      <div className="cameras-grid">
        {CAMERAS.map((cam) => (
          <div key={cam.id} className="cameras-card">
            <div className="cameras-card-head">
              <span className="cameras-card-id">{cam.id}</span>
              <span className={`cameras-card-badge cameras-card-badge-${getStatus(cam.id).toLowerCase()}`}>
                {getStatus(cam.id).toUpperCase()}
              </span>
            </div>
            <div className="cameras-card-meta">
              <div className="cameras-card-row">
                <span className="cameras-card-label">LOCATION:</span>
                <span className="cameras-card-value">{cam.location}</span>
              </div>
              <div className="cameras-card-row">
                <span className="cameras-card-label">SOURCE:</span>
                <span className="cameras-card-value">Video File</span>
              </div>
              <div className="cameras-card-row">
                <span className="cameras-card-label">STATUS:</span>
                <span className="cameras-card-value">{getStatusLabel(cam.id)}</span>
              </div>
            </div>
            <Link href="/cameras" className="cameras-view-feed">
              View Feed
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
