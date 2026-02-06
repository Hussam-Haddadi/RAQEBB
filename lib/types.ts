export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH";
export type AlertStatus = "CREATED" | "ACKNOWLEDGED" | "RESOLVED";

export type AlertType =
  | "Missing Helmet"
  | "Missing Safety Vest"
  | "Restricted Area Entry"
  | "Driver Fatigue"
  | "Heat Stress Risk";

export interface AlertTimelineEvent {
  at: number;
  status: AlertStatus;
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  cameraId: string;
  cameraName: string;
  location: string;
  timestamp: number;
  snapshot: string | null;
  confidenceScore: number;
  description: string;
  recommendedAction: string;
  status: AlertStatus;
  timeline: AlertTimelineEvent[];
  workerId?: string;
  workerName?: string;
}

export const CAMERAS = [
  { id: "CAM-001", location: "Construction Site – Main Entrance", video: "/VIDEO1.mp4" },
  { id: "CAM-002", location: "Construction Site – Work Area A", video: "/VIDEO2.mp4" },
  { id: "CAM-003", location: "Construction Site – Work Area B", video: "/VIDEO3.mp4" },
] as const;

export type VitalStatus = "NORMAL" | "WARNING" | "CRITICAL";

export interface WorkerVitals {
  heartRate: number;
  temp: number;
  systolic: number;
  diastolic: number;
  status: VitalStatus;
}

export interface Worker {
  id: string;
  name: string;
  role: "Worker" | "Driver" | "Supervisor";
  assignedArea: "Gate" | "Work Area A" | "Work Area B";
  vitals: WorkerVitals;
}
