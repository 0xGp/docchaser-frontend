import { DEMO_TODAY_ISO } from "./naming";
import type { Client, ClientCloseStatus, DriveSyncStatus } from "./types";

export function uploadedCount(client: Client): number {
  return client.items.filter((item) => item.status === "uploaded").length;
}

export function missingItems(client: Client) {
  return client.items.filter((item) => item.status !== "uploaded");
}

export function clientStatus(client: Client): ClientCloseStatus {
  if (client.items.length > 0 && uploadedCount(client) === client.items.length) {
    return "complete";
  }
  if (client.dueDateIso < DEMO_TODAY_ISO) {
    return "overdue";
  }
  return "in_progress";
}

export function driveSyncStatus(client: Client): DriveSyncStatus {
  const uploaded = uploadedCount(client);
  if (uploaded === 0) return "waiting";
  if (uploaded === client.items.length) return "synced";
  return "syncing";
}

export function nextReminderLabel(client: Client): string {
  const status = clientStatus(client);
  if (status === "complete" || client.remindersPaused) return "Reminders stopped";
  if (status === "overdue") return `Past due (${client.dueDateLabel})`;
  return client.lastNudgeLabel || "Auto-nudge Dec 6";
}

export function progressLabel(client: Client): string {
  const done = uploadedCount(client);
  const total = client.items.length;
  const status = clientStatus(client);
  if (status === "complete") return `${done} / ${total} complete`;
  if (status === "overdue") return `${done} / ${total} overdue`;
  return `${done} / ${total} uploaded`;
}

export function statusLabel(status: ClientCloseStatus): string {
  if (status === "complete") return "Complete";
  if (status === "overdue") return "Overdue";
  return "In Progress";
}
