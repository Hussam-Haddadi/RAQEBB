"use client";

import { useWorkers } from "@/lib/workforce-context";

export default function WorkforceHealthPage() {
  const { workers } = useWorkers();

  return (
    <div className="workforce-page">
      <h1 className="workforce-title">Workforce Health</h1>
      <p className="workforce-subtitle">
        Live health indicators and vital signs
      </p>

      <div className="workforce-grid">
        {workers.map((w) => (
          <div
            key={w.id}
            className="card"
            style={{
              padding: "1.25rem",
              borderLeft: `4px solid ${
                w.vitals.status === "CRITICAL"
                  ? "#f85149"
                  : w.vitals.status === "WARNING"
                  ? "#d29922"
                  : "#3fb950"
              }`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: "1rem" }}>{w.name}</div>
                <div style={{ color: "#8b949e", fontSize: "0.85rem" }}>
                  {w.id} · {w.role} · {w.assignedArea}
                </div>
              </div>
              <span className={`badge badge-${w.vitals.status.toLowerCase()}`}>
                {w.vitals.status}
              </span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.75rem",
                fontSize: "0.9rem",
              }}
            >
              <div>
                <div style={{ color: "#8b949e", fontSize: "0.75rem" }}>Heart rate</div>
                <div style={{ fontVariantNumeric: "tabular-nums" }}>{Math.round(w.vitals.heartRate)} BPM</div>
              </div>
              <div>
                <div style={{ color: "#8b949e", fontSize: "0.75rem" }}>Temperature</div>
                <div style={{ fontVariantNumeric: "tabular-nums" }}>{w.vitals.temp.toFixed(1)} °C</div>
              </div>
              <div>
                <div style={{ color: "#8b949e", fontSize: "0.75rem" }}>Blood pressure</div>
                <div style={{ fontVariantNumeric: "tabular-nums" }}>
                  {Math.round(w.vitals.systolic)}/{Math.round(w.vitals.diastolic)} mmHg
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
