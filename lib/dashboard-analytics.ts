import type { Alert, AlertType } from "./types";
import { CAMERAS } from "./types";
import type { Worker } from "./types";

const WORKER_COUNT = 6;

export function getHelmetCompliance(
  workers: Worker[],
  alerts: Alert[]
): number {
  const activeHelmet = alerts.filter(
    (a) =>
      a.type === "Missing Helmet" &&
      (a.status === "CREATED" || a.status === "ACKNOWLEDGED")
  ).length;
  const total = workers.length || WORKER_COUNT;
  const nonCompliant = Math.min(activeHelmet, total);
  const compliant = total - nonCompliant;
  const pct = total > 0 ? Math.round((compliant / total) * 100) : 92;
  return Math.max(50, Math.min(100, pct));
}

export function getViolationsToday(alerts: Alert[]): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = today.getTime();
  return alerts.filter((a) => a.timestamp >= start).length;
}

export function getMostCommonViolation(alerts: Alert[]): {
  type: AlertType;
  count: number;
  total: number;
} | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = today.getTime();
  const todayAlerts = alerts.filter((a) => a.timestamp >= start);
  if (todayAlerts.length === 0) return null;
  const byType: Record<string, number> = {};
  todayAlerts.forEach((a) => {
    byType[a.type] = (byType[a.type] ?? 0) + 1;
  });
  const entries = Object.entries(byType).sort((a, b) => b[1] - a[1]);
  const [type, count] = entries[0] ?? ["Missing Helmet", 0];
  return {
    type: type as AlertType,
    count,
    total: todayAlerts.length,
  };
}

export function getCamerasWithActiveAlerts(alerts: Alert[]): number {
  const active = alerts.filter(
    (a) =>
      (a.status === "CREATED" || a.status === "ACKNOWLEDGED") &&
      a.cameraId !== "SYS"
  );
  const cameraIds = new Set(active.map((a) => a.cameraId));
  return cameraIds.size;
}

export function getWorkforceSafetyDistribution(workers: Worker[]): {
  safe: number;
  warning: number;
  critical: number;
} {
  let safe = 0;
  let warning = 0;
  let critical = 0;
  workers.forEach((w) => {
    if (w.vitals.status === "NORMAL") safe += 1;
    else if (w.vitals.status === "WARNING") warning += 1;
    else critical += 1;
  });
  return { safe, warning, critical };
}

export function getComplianceColor(compliance: number): "green" | "yellow" | "red" {
  if (compliance > 90) return "green";
  if (compliance >= 75) return "yellow";
  return "red";
}

export function getCamerasAlertStatus(count: number): "green" | "yellow" | "red" {
  if (count === 0) return "green";
  if (count <= 2) return "yellow";
  return "red";
}
