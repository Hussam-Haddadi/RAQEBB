import type { Alert, AlertSeverity, AlertType } from "./types";
import { CAMERAS } from "./types";

const ALERT_TYPES: AlertType[] = [
  "Missing Helmet",
  "Missing Safety Vest",
  "Restricted Area Entry",
  "Driver Fatigue",
  "Heat Stress Risk",
];

const DESCRIPTIONS: Record<AlertType, string> = {
  "Missing Helmet": "Worker detected without hard hat in designated zone.",
  "Missing Safety Vest": "Individual observed without high-visibility vest in work area.",
  "Restricted Area Entry": "Unauthorized entry detected in restricted zone.",
  "Driver Fatigue": "Possible fatigue indicators detected; recommend break.",
  "Heat Stress Risk": "Vital signs indicate elevated heat stress risk.",
};

const ACTIONS: Record<AlertType, string> = {
  "Missing Helmet": "Dispatch supervisor to enforce PPE compliance.",
  "Missing Safety Vest": "Verify PPE availability and issue reminder.",
  "Restricted Area Entry": "Verify credentials and secure perimeter.",
  "Driver Fatigue": "Schedule mandatory rest break and rotation.",
  "Heat Stress Risk": "Move worker to shade, provide water, monitor vitals.",
};

const SEVERITIES: AlertSeverity[] = ["LOW", "MEDIUM", "HIGH"];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let alertCounter = 0;

export function generateAlert(overrides?: Partial<Alert>): Alert {
  alertCounter += 1;
  const type = overrides?.type ?? pick(ALERT_TYPES);
  const cam = pick(CAMERAS);
  const severity = overrides?.severity ?? pick(SEVERITIES);
  const now = Date.now();
  const id = `ALT-${String(alertCounter).padStart(5, "0")}`;
  return {
    id,
    type,
    severity,
    cameraId: cam.id,
    cameraName: cam.id,
    location: cam.location,
    timestamp: now,
    snapshot: null,
    confidenceScore: randomBetween(0.75, 0.99),
    description: DESCRIPTIONS[type],
    recommendedAction: ACTIONS[type],
    status: "CREATED",
    timeline: [{ at: now, status: "CREATED" as const }],
    ...overrides,
  };
}

export function scheduleNextAlert(
  onAlert: (alert: Alert) => void,
  getAlerts: () => Alert[]
): () => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  const schedule = () => {
    const delay = 10000 + Math.random() * 20000;
    timeoutId = setTimeout(() => {
      onAlert(generateAlert());
      schedule();
    }, delay);
  };
  schedule();
  return () => clearTimeout(timeoutId);
}
