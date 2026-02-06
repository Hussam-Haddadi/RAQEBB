"use client";

import { useState, useMemo } from "react";
import { useAlerts } from "@/lib/alerts-context";
import { CAMERAS } from "@/lib/types";
import type { Alert, AlertSeverity, AlertStatus } from "@/lib/types";

const SEVERITY_OPTIONS: AlertSeverity[] = ["LOW", "MEDIUM", "HIGH"];
const STATUS_OPTIONS: AlertStatus[] = ["CREATED", "ACKNOWLEDGED", "RESOLVED"];
const TIME_OPTIONS = ["All Time", "Last hour", "Last 6 hours", "Today", "Last 7 days"];

function AlertListCard({
  alert: a,
  isSelected,
  onSelect,
}: {
  alert: Alert;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const isVest = a.type === "Missing Safety Vest";
  const timeStr = new Date(a.timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  return (
    <div
      className={`alerts-list-card ${isSelected ? "alerts-list-card-selected" : ""}`}
      onClick={onSelect}
      onKeyDown={(e) => e.key === "Enter" && onSelect()}
      role="button"
      tabIndex={0}
    >
      <span className="alerts-list-icon">
        {isVest ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d29922" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#da3633" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        )}
      </span>
      <div className="alerts-list-body">
        <span className={`alerts-list-type alerts-list-type-${a.type === "Missing Helmet" ? "orange" : "yellow"}`}>
          {a.type}
        </span>
        <span className="alerts-list-time">{timeStr}</span>
        <span className="alerts-list-camera">{a.cameraName}</span>
        <span className="alerts-list-location">{a.location}</span>
      </div>
      <span className={`alerts-list-status alerts-list-status-${a.status.toLowerCase()}`}>
        {a.status}
      </span>
    </div>
  );
}

function AlertDetailPanel({
  alert: a,
  onClose,
  note,
  onNoteChange,
}: {
  alert: Alert;
  onClose: () => void;
  note: string;
  onNoteChange: (value: string) => void;
}) {
  const { acknowledge, resolve } = useAlerts();
  const [showNotes, setShowNotes] = useState(false);
  return (
    <div className="alerts-detail-panel">
      <div className="alerts-detail-header">
        <h2>Alert Details</h2>
        <button type="button" className="alerts-detail-close" onClick={onClose} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      <div className="alerts-detail-snapshot">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        <span>No snapshot available</span>
      </div>
      <div className="alerts-detail-meta">
        <div className="alerts-detail-row">
          <span className="alerts-detail-label">TYPE:</span>
          <span className="alerts-detail-value">
            {a.type}
            <span className="alerts-detail-type-dot" />
          </span>
        </div>
        <div className="alerts-detail-row">
          <span className="alerts-detail-label">SEVERITY:</span>
          <span className={`alerts-detail-value alerts-detail-severity-${a.severity.toLowerCase()}`}>
            {a.severity}
          </span>
        </div>
        <div className="alerts-detail-row">
          <span className="alerts-detail-label">CAMERA:</span>
          <span className="alerts-detail-value">{a.cameraName}</span>
        </div>
        <div className="alerts-detail-row">
          <span className="alerts-detail-label">LOCATION:</span>
          <span className="alerts-detail-value">{a.location}</span>
        </div>
        <div className="alerts-detail-row">
          <span className="alerts-detail-label">CONFIDENCE:</span>
          <span className="alerts-detail-value">{(a.confidenceScore * 100).toFixed(0)}%</span>
        </div>
      </div>
      <p className="alerts-detail-desc">{a.description}</p>
      <p className="alerts-detail-action">
        <strong>Recommended action:</strong> {a.recommendedAction}
      </p>
      <div className="alerts-detail-timeline">
        <span className="alerts-detail-label">Timeline</span>
        <ul>
          {a.timeline.map((e, i) => (
            <li key={i}>
              {e.status} — {new Date(e.at).toLocaleString()}
            </li>
          ))}
        </ul>
      </div>
      <div className="alerts-detail-actions">
        {a.status === "CREATED" && (
          <>
            <button type="button" className="btn btn-primary" onClick={() => acknowledge(a.id)}>
              Acknowledge
            </button>
            <button type="button" className="btn" onClick={() => resolve(a.id)}>
              Resolve
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setShowNotes((v) => !v)}
            >
              Notes
            </button>
          </>
        )}
        {a.status === "ACKNOWLEDGED" && (
          <>
            <button type="button" className="btn btn-primary" onClick={() => resolve(a.id)}>
              Resolve
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setShowNotes((v) => !v)}
            >
              Notes
            </button>
          </>
        )}
        {a.status === "RESOLVED" && (
          <button
            type="button"
            className="btn"
            onClick={() => setShowNotes((v) => !v)}
          >
            Notes
          </button>
        )}
      </div>
      {showNotes && (
        <div className="alerts-detail-notes">
          <label className="alerts-detail-label">Notes</label>
          <textarea
            className="alerts-detail-notes-input"
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder="Add a note for this alert..."
            rows={3}
          />
          <button
            type="button"
            className="btn btn-primary alerts-detail-notes-submit"
            onClick={() => setShowNotes(false)}
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}

export default function AlertsPage() {
  const { alerts } = useAlerts();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesByAlertId, setNotesByAlertId] = useState<Record<string, string>>({});
  const [filterCamera, setFilterCamera] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [filterTime, setFilterTime] = useState<string>("All Time");

  const filtered = useMemo(() => {
    let list = [...alerts];
    if (filterCamera !== "all") {
      list = list.filter((a) => a.cameraId === filterCamera);
    }
    if (filterStatus !== "all") {
      list = list.filter((a) => a.status === filterStatus);
    }
    if (filterSeverity !== "all") {
      list = list.filter((a) => a.severity === filterSeverity);
    }
    if (filterTime !== "All Time") {
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;
      const sixHours = 6 * oneHour;
      const dayStart = new Date();
      dayStart.setHours(0, 0, 0, 0);
      const sevenDays = 7 * 24 * oneHour;
      list = list.filter((a) => {
        const t = a.timestamp;
        if (filterTime === "Last hour") return now - t <= oneHour;
        if (filterTime === "Last 6 hours") return now - t <= sixHours;
        if (filterTime === "Today") return t >= dayStart.getTime();
        if (filterTime === "Last 7 days") return now - t <= sevenDays;
        return true;
      });
    }
    return list;
  }, [alerts, filterCamera, filterStatus, filterSeverity, filterTime]);

  const activeCount = alerts.filter(
    (a) => a.status === "CREATED" || a.status === "ACKNOWLEDGED"
  ).length;

  const selected = selectedId
    ? alerts.find((a) => a.id === selectedId) ?? filtered[0]
    : filtered[0];
  const effectiveSelectedId = selected?.id ?? null;

  const clearFilters = () => {
    setFilterCamera("all");
    setFilterStatus("all");
    setFilterSeverity("all");
    setFilterTime("All Time");
  };

  return (
    <div className="alerts-page">
      <header className="alerts-header">
        <div>
          <h1>Alerts & Violations</h1>
          <p>INCIDENT REVIEW & MANAGEMENT</p>
        </div>
        <div className="alerts-summary-cards">
          <div className="alerts-summary-card alerts-summary-total">
            <span className="alerts-summary-value">{alerts.length}</span>
            <span className="alerts-summary-label">TOTAL</span>
          </div>
          <div className="alerts-summary-card alerts-summary-active">
            <span className="alerts-summary-value">{activeCount}</span>
            <span className="alerts-summary-label">ACTIVE</span>
          </div>
        </div>
      </header>

      <div className="alerts-filters">
        <div className="alerts-filter-group">
          <label>CAMERA</label>
          <select
            value={filterCamera}
            onChange={(e) => setFilterCamera(e.target.value)}
            className="alerts-filter-select"
          >
            <option value="all">All Cameras</option>
            {CAMERAS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}
              </option>
            ))}
          </select>
        </div>
        <div className="alerts-filter-group">
          <label>STATUS</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="alerts-filter-select"
          >
            <option value="all">All Status</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="alerts-filter-group">
          <label>SEVERITY</label>
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="alerts-filter-select"
          >
            <option value="all">All Severity</option>
            {SEVERITY_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="alerts-filter-group">
          <label>TIME RANGE</label>
          <select
            value={filterTime}
            onChange={(e) => setFilterTime(e.target.value)}
            className="alerts-filter-select"
          >
            {TIME_OPTIONS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="alerts-clear-btn" onClick={clearFilters}>
          Clear Filters
        </button>
      </div>

      <div className="alerts-layout">
        <div className="alerts-list-panel">
          <h3 className="alerts-panel-title">Alerts ({filtered.length})</h3>
          <div className="alerts-list">
            {filtered.map((a) => (
              <AlertListCard
                key={a.id}
                alert={a}
                isSelected={effectiveSelectedId === a.id}
                onSelect={() => setSelectedId(a.id)}
              />
            ))}
          </div>
        </div>
        <div className="alerts-detail-wrap">
          {selected ? (
            <AlertDetailPanel
              alert={selected}
              onClose={() => setSelectedId(null)}
              note={notesByAlertId[selected.id] ?? ""}
              onNoteChange={(value) =>
                setNotesByAlertId((prev) => ({ ...prev, [selected.id]: value }))
              }
            />
          ) : (
            <div className="alerts-detail-empty">
              <span>Select an alert to view details</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
