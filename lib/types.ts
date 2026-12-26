export type NamingRuleId = "client-date-doc" | "date-doc" | "client-doc-date";

export type DriveProvider = "google" | "onedrive";

export type FileKind = "pdf" | "image" | "spreadsheet";

export type ItemStatus = "pending" | "uploaded";

export type ClientCloseStatus = "complete" | "in_progress" | "overdue";

export type DriveSyncStatus = "synced" | "syncing" | "waiting";

export interface TemplateItem {
  id: string;
  name: string;
  accepted: FileKind[];
  required: boolean;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  items: TemplateItem[];
}

export interface UploadedFile {
  originalName: string;
  extension: string;
  kind: FileKind;
  sizeLabel: string;
  uploadedAt: string;
}

export interface ChecklistItem {
  id: string;
  name: string;
  accepted: FileKind[];
  status: ItemStatus;
  file?: UploadedFile;
  reuploadNote?: string;
}

export interface Client {
  id: string;
  token: string;
  name: string;
  contactName: string;
  email: string;
  sms: string;
  templateId: string;
  sendLabel: string;
  dueDay: number;
  dueDateIso: string;
  dueDateLabel: string;
  nudgeDays: number[];
  monthLabel: string;
  items: ChecklistItem[];
  remindersPaused: boolean;
  lastNudgeLabel: string;
  requestSent: boolean;
}

export interface AuditEvent {
  id: string;
  at: string;
  clientId?: string;
  actor: string;
  action: string;
  detail: string;
}

export interface OutboxMessage {
  id: string;
  clientId: string;
  channel: "email" | "sms";
  subject: string;
  body: string;
  missingItems: string[];
  sentAt: string;
  kind: "initial" | "nudge" | "reupload";
  itemId?: string;
}

export interface FirmSettings {
  firmName: string;
  workEmail: string;
  signedIn: boolean;
  onboardingComplete: boolean;
  driveProvider: DriveProvider | null;
  driveEmail: string;
  rootFolder: string;
  namingRule: NamingRuleId;
  smsEnabled: boolean;
  emailCopy: string;
  smsCopy: string;
  nudgeDay1: number;
  nudgeDay3: number;
  nudgeDay6: number;
  planName: string;
  planPrice: string;
}

export interface AppState {
  firm: FirmSettings;
  templates: Template[];
  clients: Client[];
  audit: AuditEvent[];
  outbox: OutboxMessage[];
  revision: number;
}

export interface NewClientInput {
  name: string;
  contactName: string;
  email: string;
  sms: string;
  templateId: string;
  sendNow: boolean;
}

export interface UploadInput {
  originalName: string;
  extension: string;
  kind: FileKind;
  sizeLabel: string;
}
