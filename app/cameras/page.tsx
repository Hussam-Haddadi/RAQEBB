"use client";

import { CameraFeedsGrid } from "@/components/CameraFeed";
import { LiveAlertsFeed } from "@/components/LiveAlertsFeed";

export default function LiveCamerasPage() {
  return (
    <div className="live-cameras-page">
      <h1 className="live-cameras-title">Live Cameras</h1>
      <p className="live-cameras-subtitle">
        Real-time feeds and detection events
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr) 320px",
          gap: "1.5rem",
          flex: 1,
          minHeight: 0,
        }}
        className="cameras-layout"
      >
        <div style={{ minHeight: 0, overflow: "auto" }}>
          <CameraFeedsGrid />
        </div>
        <div style={{ minHeight: 0, display: "flex", flexDirection: "column" }}>
          <LiveAlertsFeed />
        </div>
      </div>
    </div>
  );
}
