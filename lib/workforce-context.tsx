"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Worker } from "./types";
import { getInitialWorkers, isHeatStressRisk, tickVitals } from "./vitals-engine";
import { useAlerts } from "./alerts-context";

interface WorkforceContextValue {
  workers: Worker[];
}

const WorkforceContext = createContext<WorkforceContextValue | null>(null);

export function WorkforceProvider({ children }: { children: React.ReactNode }) {
  const [workers, setWorkers] = useState<Worker[]>(() => getInitialWorkers());
  const { addHealthAlert } = useAlerts();
  const lastAlertRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const id = setInterval(() => {
      setWorkers((prev) => tickVitals(prev));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    workers.forEach((w) => {
      if (isHeatStressRisk(w.vitals) && !lastAlertRef.current.has(w.id)) {
        lastAlertRef.current.add(w.id);
        addHealthAlert(w.id, w.name);
      }
      if (!isHeatStressRisk(w.vitals)) {
        lastAlertRef.current.delete(w.id);
      }
    });
  }, [workers, addHealthAlert]);

  const value: WorkforceContextValue = { workers };
  return (
    <WorkforceContext.Provider value={value}>{children}</WorkforceContext.Provider>
  );
}

export function useWorkers(): WorkforceContextValue {
  const ctx = useContext(WorkforceContext);
  if (!ctx) throw new Error("useWorkers must be used within WorkforceProvider");
  return ctx;
}
