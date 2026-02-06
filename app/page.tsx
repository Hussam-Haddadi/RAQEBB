"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAlerts } from "@/lib/alerts-context";
import { useWorkers } from "@/lib/workforce-context";
import { CAMERAS } from "@/lib/types";
import type { AlertType } from "@/lib/types";
import {
  getHelmetCompliance,
  getViolationsToday,
  getMostCommonViolation,
  getCamerasWithActiveAlerts,
  getWorkforceSafetyDistribution,
  getComplianceColor,
  getCamerasAlertStatus,
} from "@/lib/dashboard-analytics";

const ALERT_SHORT_LABEL: Record<AlertType, string> = {
  "Missing Helmet": "No Helmet",
  "Missing Safety Vest": "No Vest",
  "Restricted Area Entry": "Restricted Area",
  "Driver Fatigue": "Fatigue",
  "Heat Stress Risk": "Heat Stress",
};

function getMostViolatingCameraId(alerts: { cameraId: string; timestamp: number }[]): string {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = today.getTime();
  const byCam: Record<string, number> = {};
  CAMERAS.forEach((c) => { byCam[c.id] = 0; });
  alerts.forEach((a) => {
    if (a.timestamp >= todayStart) byCam[a.cameraId] = (byCam[a.cameraId] ?? 0) + 1;
  });
  const entries = Object.entries(byCam).sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] ?? CAMERAS[0].id;
}

function ComplianceRadial({ value, color }: { value: number; color: "green" | "yellow" | "red" }) {
  const r = 42;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (value / 100) * circumference;
  return (
    <div className={`analytics-radial analytics-radial-${color}`}>
      <svg viewBox="0 0 100 100" className="analytics-radial-svg">
        <circle className="analytics-radial-bg" cx="50" cy="50" r={r} fill="none" strokeWidth="8" />
        <circle
          className="analytics-radial-fill"
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <span className="analytics-radial-value">{value}%</span>
    </div>
  );
}

export default function DashboardPage() {
  const { alerts } = useAlerts();
  const { workers } = useWorkers();
  const prevTotalRef = useRef<number>(0);
  const [violationTrend, setViolationTrend] = useState<1 | -1 | 0>(0);

  const active = alerts.filter((a) => a.status === "CREATED" || a.status === "ACKNOWLEDGED");
  const totalToday = useMemo(() => getViolationsToday(alerts), [alerts]);
  const mostViolating = getMostViolatingCameraId(alerts);
  const lastAlert = alerts[0];
  const lastAlertTime = lastAlert
    ? new Date(lastAlert.timestamp).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true })
    : "—";

  const helmetCompliance = useMemo(() => getHelmetCompliance(workers, alerts), [workers, alerts]);
  const complianceColor = getComplianceColor(helmetCompliance);
  const mostCommon = useMemo(() => getMostCommonViolation(alerts), [alerts]);
  const camerasWithAlerts = useMemo(() => getCamerasWithActiveAlerts(alerts), [alerts]);
  const camerasAlertStatus = getCamerasAlertStatus(camerasWithAlerts);
  const workforceDist = useMemo(() => getWorkforceSafetyDistribution(workers), [workers]);
  const workforceTotal = workforceDist.safe + workforceDist.warning + workforceDist.critical;

  useEffect(() => {
    const t = setInterval(() => {
      if (totalToday > prevTotalRef.current) setViolationTrend(1);
      else if (totalToday < prevTotalRef.current) setViolationTrend(-1);
      else setViolationTrend(0);
      prevTotalRef.current = totalToday;
    }, 6000);
    return () => clearInterval(t);
  }, [totalToday]);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <p>SYSTEM OVERVIEW & STATUS</p>
      </header>

      <section className="analytics-overview">
        <h2 className="analytics-overview-title">Safety Analytics Overview</h2>
        <p className="analytics-overview-desc">Detection summary and compliance indicators</p>

        <div className="analytics-grid">
          <div className="analytics-card analytics-card-compliance">
            <div className="analytics-card-label">Helmet Compliance</div>
            <ComplianceRadial value={helmetCompliance} color={complianceColor} />
            <div className="analytics-card-sublabel">
              {helmetCompliance > 90 ? "Within target" : helmetCompliance >= 75 ? "Needs attention" : "Below threshold"}
            </div>
          </div>

          <div className="analytics-card analytics-card-violations">
            <div className="analytics-card-label">Active Violations (Today)</div>
            <div className="analytics-violations-value-wrap">
              <span className="analytics-violations-value">{totalToday}</span>
              <span className={`analytics-trend analytics-trend-${violationTrend === 1 ? "up" : violationTrend === -1 ? "down" : "flat"}`}>
                {violationTrend === 1 ? "↑" : violationTrend === -1 ? "↓" : "−"}
              </span>
            </div>
            <div className="analytics-card-sublabel">Total detection events today</div>
          </div>

          <div className="analytics-card analytics-card-common">
            <div className="analytics-card-label">Most Common Violation</div>
            <div className="analytics-common-wrap">
              <span className="analytics-common-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </span>
              <div className="analytics-common-text">
                <span className="analytics-common-type">{mostCommon?.type ?? "—"}</span>
                <span className="analytics-common-count">
                  {mostCommon ? `${mostCommon.count} of ${mostCommon.total} today` : "No violations today"}
                </span>
              </div>
            </div>
          </div>

          <div className={`analytics-card analytics-card-cameras analytics-status-${camerasAlertStatus}`}>
            <div className="analytics-card-label">Cameras With Active Alerts</div>
            <div className="analytics-cameras-value">{camerasWithAlerts} of {CAMERAS.length}</div>
            <div className="analytics-card-sublabel">
              {camerasAlertStatus === "green" ? "All clear" : camerasAlertStatus === "yellow" ? "Partial coverage" : "Multiple zones in alert"}
            </div>
          </div>

          <div className="analytics-card analytics-card-workforce">
            <div className="analytics-card-label">Workforce Safety Status</div>
            <div className="analytics-bar-wrap">
              <div
                className="analytics-bar analytics-bar-safe"
                style={{ width: workforceTotal ? `${(workforceDist.safe / workforceTotal) * 100}%` : "100%" }}
              />
              <div
                className="analytics-bar analytics-bar-warning"
                style={{ width: workforceTotal ? `${(workforceDist.warning / workforceTotal) * 100}%` : "0%" }}
              />
              <div
                className="analytics-bar analytics-bar-critical"
                style={{ width: workforceTotal ? `${(workforceDist.critical / workforceTotal) * 100}%` : "0%" }}
              />
            </div>
            <div className="analytics-bar-legend">
              <span><i className="analytics-legend-dot safe" /> Safe {workforceDist.safe}</span>
              <span><i className="analytics-legend-dot warning" /> Warning {workforceDist.warning}</span>
              <span><i className="analytics-legend-dot critical" /> Critical {workforceDist.critical}</span>
            </div>
          </div>
        </div>
      </section>

      <div
        className={`dashboard-status-card ${active.length > 0 ? "dashboard-status-alert" : ""}`}
      >
        <span className="dashboard-status-icon">
          {active.length > 0 ? (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          ) : (
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          )}
        </span>
        <div>
          <div className="dashboard-status-title">System Status</div>
          <div className="dashboard-status-desc">
            {active.length > 0 ? "Active Alerts Detected" : "All systems operational"}
          </div>
        </div>
      </div>

      <div className="dashboard-kpis">
        <div className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </span>
          <span className="dashboard-kpi-value">{CAMERAS.length}</span>
          <span className="dashboard-kpi-label">ACTIVE CAMERAS</span>
        </div>
        <div className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon dashboard-kpi-icon-warning">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <span className="dashboard-kpi-value">{active.length}</span>
          <span className="dashboard-kpi-label">ACTIVE ALERTS</span>
        </div>
        <div className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
            </svg>
          </span>
          <span className="dashboard-kpi-value">{totalToday}</span>
          <span className="dashboard-kpi-label">TOTAL ALERTS TODAY</span>
        </div>
        <div className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
            </svg>
          </span>
          <span className="dashboard-kpi-value dashboard-kpi-value-accent">{mostViolating}</span>
          <span className="dashboard-kpi-label">MOST VIOLATING CAMERA</span>
        </div>
        <div className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
            </svg>
          </span>
          <span className="dashboard-kpi-value dashboard-kpi-value-accent">{lastAlertTime}</span>
          <span className="dashboard-kpi-label">LAST ALERT</span>
        </div>
      </div>

      <section className="dashboard-section">
        <h2 className="dashboard-section-title">Recent Alerts</h2>
        <div className="dashboard-alerts-list">
          {alerts.slice(0, 6).map((a) => (
            <div key={a.id} className="dashboard-alert-row">
              <span className="dashboard-alert-badge">▲ {ALERT_SHORT_LABEL[a.type]}</span>
              <div className="dashboard-alert-meta">
                <span className="dashboard-alert-camera">{a.cameraName}</span>
                <span className="dashboard-alert-time">
                  {new Date(a.timestamp).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <h2 className="dashboard-section-title">Quick Actions</h2>
        <div className="dashboard-actions">
          <Link href="/cameras" className="dashboard-action-card">
            <span className="dashboard-action-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </span>
            <span>View Live Cameras</span>
          </Link>
          <Link href="/alerts" className="dashboard-action-card">
            <span className="dashboard-action-icon dashboard-action-icon-warning">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </span>
            <span>Review Alerts</span>
          </Link>
          <Link href="/cameras-info" className="dashboard-action-card">
            <span className="dashboard-action-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </span>
            <span>Manage Cameras</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
