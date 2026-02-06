"use client";

import { useAlerts } from "@/lib/alerts-context";
import { CAMERAS } from "@/lib/types";
import { LiveTime } from "./LiveTime";

export function CameraFeed({
  cameraId,
  location,
  videoSrc,
  index,
}: {
  cameraId: string;
  location: string;
  videoSrc: string;
  index: number;
}) {
  const { alerts } = useAlerts();
  const hasAlert = alerts.some(
    (a) => a.cameraId === cameraId && (a.status === "CREATED" || a.status === "ACKNOWLEDGED")
  );
  const status = hasAlert ? "ALERT" : "SAFE";

  return (
    <div className="card" style={{ position: "relative", aspectRatio: "16/10", overflow: "hidden" }}>
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        src={videoSrc}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "8px 12px",
          background: "linear-gradient(to bottom, rgba(0,0,0,0.7), transparent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "6px",
        }}
      >
        <span className="live-ts" style={{ color: "#fff" }}>
          <LiveTime />
        </span>
        <span style={{ color: "#fff", fontSize: "0.85rem", fontWeight: 600 }}>
          {cameraId}
        </span>
        <span className={`badge badge-${status === "SAFE" ? "safe" : "alert"}`}>
          {status}
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "6px 12px",
          background: "linear-gradient(to top, rgba(0,0,0,0.75), transparent)",
          color: "rgba(255,255,255,0.95)",
          fontSize: "0.8rem",
        }}
      >
        {location}
      </div>
    </div>
  );
}

export function CameraFeedsGrid() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        gap: "1rem",
      }}
    >
      {CAMERAS.map((cam, i) => (
        <CameraFeed
          key={cam.id}
          cameraId={cam.id}
          location={cam.location}
          videoSrc={cam.video}
          index={i}
        />
      ))}
    </div>
  );
}
