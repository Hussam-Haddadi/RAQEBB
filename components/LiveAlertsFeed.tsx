"use client";

import { useAlerts } from "@/lib/alerts-context";
import type { Alert } from "@/lib/types";

function AlertRow({ a }: { a: Alert }) {
  return (
    <div
      style={{
        padding: "0.6rem 0.75rem",
        borderBottom: "1px solid #21262d",
        fontSize: "0.85rem",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
        <span className={`badge badge-${a.severity.toLowerCase()}`}>{a.severity}</span>
        <span className={`badge badge-${a.status.toLowerCase()}`}>{a.status}</span>
      </div>
      <div style={{ fontWeight: 500 }}>{a.type}</div>
      <div style={{ color: "#8b949e", fontSize: "0.8rem" }}>
        {a.cameraName} · {new Date(a.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
}

export function LiveAlertsFeed() {
  const { alerts } = useAlerts();
  const recent = alerts.slice(0, 12);

  return (
    <div className="card" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div
        style={{
          padding: "0.75rem 1rem",
          borderBottom: "1px solid #30363d",
          fontWeight: 600,
          fontSize: "0.95rem",
        }}
      >
        Live alerts feed
      </div>
      <div style={{ flex: 1, overflow: "auto", minHeight: 0 }}>
        {recent.length === 0 ? (
          <div style={{ padding: "1rem", color: "#8b949e", fontSize: "0.9rem" }}>
            No active detection events
          </div>
        ) : (
          recent.map((a) => <AlertRow key={a.id} a={a} />)
        )}
      </div>
    </div>
  );
}
