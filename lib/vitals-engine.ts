import type { Worker, WorkerVitals, VitalStatus } from "./types";

const WORKERS: Omit<Worker, "vitals">[] = [
  { id: "EMP-001", name: "Ahmed Al-Harbi", role: "Worker", assignedArea: "Gate" },
  { id: "EMP-002", name: "Faisal Al-Otaibi", role: "Worker", assignedArea: "Work Area A" },
  { id: "EMP-003", name: "Mohammed Al-Qahtani", role: "Driver", assignedArea: "Gate" },
  { id: "EMP-004", name: "Abdullah Al-Mutairi", role: "Worker", assignedArea: "Work Area B" },
  { id: "EMP-005", name: "Saud Al-Dosari", role: "Supervisor", assignedArea: "Work Area A" },
  { id: "EMP-006", name: "Khaled Al-Ghamdi", role: "Worker", assignedArea: "Work Area B" },
];

function clamp(min: number, max: number, v: number): number {
  return Math.max(min, Math.min(max, v));
}

function drift(current: number, target: number, maxStep: number): number {
  const d = target - current;
  const step = Math.sign(d) * Math.min(Math.abs(d), maxStep);
  return current + step;
}

function getStatus(v: WorkerVitals): VitalStatus {
  if (v.temp >= 39 || v.heartRate >= 110 || v.systolic >= 160 || v.diastolic >= 100) return "CRITICAL";
  if (v.temp >= 37.5 || v.heartRate >= 95 || v.systolic >= 140 || v.diastolic >= 90) return "WARNING";
  return "NORMAL";
}

const NORMAL_RANGES = {
  heartRate: { min: 60, max: 90 },
  temp: { min: 36.2, max: 37.2 },
  systolic: { min: 110, max: 130 },
  diastolic: { min: 70, max: 85 },
};

export function getInitialWorkers(): Worker[] {
  return WORKERS.map((w) => ({
    ...w,
    vitals: {
      heartRate: 72 + (Math.random() * 14 - 7),
      temp: 36.5 + Math.random() * 0.6,
      systolic: 118 + (Math.random() * 14 - 7),
      diastolic: 76 + (Math.random() * 8 - 4),
      status: "NORMAL",
    },
  }));
}

export function tickVitals(workers: Worker[]): Worker[] {
  const stressWorkerIndex = Math.random() < 0.12 ? Math.floor(Math.random() * workers.length) : -1;
  return workers.map((w, i) => {
    const v = w.vitals;
    const isStressed = i === stressWorkerIndex;
    const targetHR = isStressed
      ? 96 + Math.random() * 10
      : NORMAL_RANGES.heartRate.min + Math.random() * (NORMAL_RANGES.heartRate.max - NORMAL_RANGES.heartRate.min);
    const targetTemp = isStressed
      ? 37.5 + Math.random() * 0.8
      : NORMAL_RANGES.temp.min + Math.random() * (NORMAL_RANGES.temp.max - NORMAL_RANGES.temp.min);
    const targetSys = NORMAL_RANGES.systolic.min + Math.random() * (NORMAL_RANGES.systolic.max - NORMAL_RANGES.systolic.min);
    const targetDia = NORMAL_RANGES.diastolic.min + Math.random() * (NORMAL_RANGES.diastolic.max - NORMAL_RANGES.diastolic.min);
    const heartRate = clamp(50, 120, drift(v.heartRate, targetHR, 1.5));
    const temp = clamp(35.5, 39.5, drift(v.temp, targetTemp, 0.08));
    const systolic = clamp(90, 180, drift(v.systolic, targetSys, 2));
    const diastolic = clamp(60, 110, drift(v.diastolic, targetDia, 1.5));
    const vitals: WorkerVitals = { heartRate, temp, systolic, diastolic, status: "NORMAL" };
    vitals.status = getStatus(vitals);
    return { ...w, vitals };
  });
}

export function isHeatStressRisk(v: WorkerVitals): boolean {
  return v.status === "CRITICAL" || (v.status === "WARNING" && (v.temp >= 37.8 || v.heartRate >= 100));
}
