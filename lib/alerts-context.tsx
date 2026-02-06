"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Alert } from "./types";
import { CAMERAS } from "./types";
import { generateAlert, scheduleNextAlert } from "./alert-engine";

interface AlertsContextValue {
  alerts: Alert[];
  acknowledge: (id: string) => void;
  resolve: (id: string) => void;
  addHealthAlert: (workerId: string, workerName: string) => void;
}

const AlertsContext = createContext<AlertsContextValue | null>(null);

function seedAlerts(): Alert[] {
  const types = ["Missing Helmet", "Missing Safety Vest", "Restricted Area Entry", "Driver Fatigue"] as const;
  const statuses: Array<"CREATED" | "ACKNOWLEDGED" | "RESOLVED"> = ["RESOLVED", "RESOLVED", "ACKNOWLEDGED", "CREATED", "CREATED"];
  const base = Date.now() - 4 * 3600 * 1000;
  return statuses.map((status, i) => {
    const cam = CAMERAS[i % CAMERAS.length];
    const t = base + i * 45 * 60 * 1000;
    const a = generateAlert({
      type: types[i % types.length],
      cameraId: cam.id,
      cameraName: cam.id,
      location: cam.location,
      timestamp: t,
      status,
      timeline:
        status === "RESOLVED"
          ? [
              { at: t, status: "CREATED" as const },
              { at: t + 120000, status: "ACKNOWLEDGED" as const },
              { at: t + 300000, status: "RESOLVED" as const },
            ]
          : status === "ACKNOWLEDGED"
          ? [
              { at: t, status: "CREATED" as const },
              { at: t + 60000, status: "ACKNOWLEDGED" as const },
            ]
          : [{ at: t, status: "CREATED" as const }],
    });
    return a;
  });
}

export function AlertsProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<Alert[]>(seedAlerts);
  const alertsRef = useRef<Alert[]>([]);
  alertsRef.current = alerts;

  const addAlert = useCallback((alert: Alert) => {
    setAlerts((prev) => [alert, ...prev].slice(0, 200));
  }, []);

  const addHealthAlert = useCallback((workerId: string, workerName: string) => {
    addAlert(
      generateAlert({
        type: "Heat Stress Risk",
        severity: "HIGH",
        cameraId: "SYS",
        cameraName: "Health Monitor",
        location: "Workforce Health",
        description: `Vital signs indicate elevated heat stress risk for ${workerName}.`,
        recommendedAction: "Move worker to shade, provide water, monitor vitals.",
        workerId,
        workerName,
      })
    );
  }, [addAlert]);

  useEffect(() => {
    const cancel = scheduleNextAlert(addAlert, () => alertsRef.current);
    return cancel;
  }, [addAlert]);

  const acknowledge = useCallback((id: string) => {
    const now = Date.now();
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id && a.status === "CREATED"
          ? {
              ...a,
              status: "ACKNOWLEDGED" as const,
              timeline: [...a.timeline, { at: now, status: "ACKNOWLEDGED" as const }],
            }
          : a
      )
    );
  }, []);

  const resolve = useCallback((id: string) => {
    const now = Date.now();
    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const status = "RESOLVED" as const;
        const timeline = [...a.timeline, { at: now, status }];
        if (a.status === "CREATED") timeline.splice(1, 0, { at: now - 1, status: "ACKNOWLEDGED" as const });
        return { ...a, status, timeline };
      })
    );
  }, []);

  const value: AlertsContextValue = { alerts, acknowledge, resolve, addHealthAlert };
  return <AlertsContext.Provider value={value}>{children}</AlertsContext.Provider>;
}

export function useAlerts(): AlertsContextValue {
  const ctx = useContext(AlertsContext);
  if (!ctx) throw new Error("useAlerts must be used within AlertsProvider");
  return ctx;
}
