"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createId, nowLabel, slugify } from "@/lib/ids";
import { buildEmailPreview, buildSmsPreview } from "@/lib/messages";
import { MONTH_LABEL } from "@/lib/naming";
import { createSeedState } from "@/lib/seed";
import {
  getAppState,
  getHydrated,
  getServerAppState,
  getServerHydrated,
  replaceAppState,
  setAppState,
  subscribeAppState,
} from "@/lib/store";
import { missingItems, uploadedCount } from "@/lib/status";
import type {
  AppState,
  AuditEvent,
  Client,
  DriveProvider,
  FirmSettings,
  NamingRuleId,
  NewClientInput,
  OutboxMessage,
  Template,
  UploadInput,
} from "@/lib/types";

interface ToastState {
  id: number;
  message: string;
}

interface DocChaserContextValue {
  state: AppState;
  hydrated: boolean;
  toast: ToastState | null;
  showToast: (message: string) => void;
  signUp: (firmName: string, workEmail: string) => void;
  enterWorkspace: (completeOnboarding?: boolean) => void;
  connectDrive: (provider: DriveProvider, folder: string) => void;
  setNamingRule: (rule: NamingRuleId) => void;
  setRootFolder: (folder: string) => void;
  finishOnboarding: () => void;
  saveTemplate: (template: Template) => void;
  addClient: (input: NewClientInput) => Client;
  sendNudge: (clientId: string) => void;
  uploadItem: (token: string, itemId: string, file: UploadInput) => void;
  requestReupload: (clientId: string, itemId: string, note: string) => void;
  updateSettings: (patch: Partial<FirmSettings>) => void;
  markPortalOpened: (token: string) => void;
  resetDemo: () => void;
}

const DocChaserContext = createContext<DocChaserContextValue | null>(null);

function bump(state: AppState, patch: Partial<AppState>): AppState {
  return { ...state, ...patch, revision: state.revision + 1 };
}

function auditEntry(
  action: string,
  detail: string,
  actor: string,
  clientId?: string,
): AuditEvent {
  return {
    id: createId("aud"),
    at: nowLabel(),
    clientId,
    actor,
    action,
    detail,
  };
}

function originNow(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

export function DocChaserProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribeAppState, getAppState, getServerAppState);
  const hydrated = useSyncExternalStore(subscribeAppState, getHydrated, getServerHydrated);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 2600);
  }, []);

  const signUp = useCallback((firmName: string, workEmail: string) => {
    setAppState((current) =>
      bump(current, {
        firm: {
          ...current.firm,
          firmName: firmName.trim() || current.firm.firmName,
          workEmail: workEmail.trim() || current.firm.workEmail,
        },
        audit: [
          auditEntry(
            "Magic link sent",
            `Sign-in link sent to ${workEmail.trim()}`,
            "DocChaser",
          ),
          ...current.audit,
        ],
      }),
    );
  }, []);

  const enterWorkspace = useCallback((completeOnboarding = false) => {
    setAppState((current) =>
      bump(current, {
        firm: {
          ...current.firm,
          signedIn: true,
          onboardingComplete: completeOnboarding || current.firm.onboardingComplete,
        },
        audit: [
          auditEntry("Signed in", `${current.firm.workEmail} entered the workspace`, current.firm.firmName),
          ...current.audit,
        ],
      }),
    );
  }, []);

  const connectDrive = useCallback((provider: DriveProvider, folder: string) => {
    setAppState((current) =>
      bump(current, {
        firm: {
          ...current.firm,
          driveProvider: provider,
          driveEmail:
            provider === "google"
              ? current.firm.workEmail
              : `docs@${current.firm.workEmail.split("@")[1] ?? "millerbookkeeping.co"}`,
          rootFolder: folder,
        },
        audit: [
          auditEntry(
            "Drive connected",
            `${provider === "google" ? "Google Drive" : "OneDrive"} connected · ${folder}`,
            current.firm.firmName,
          ),
          ...current.audit,
        ],
      }),
    );
  }, []);

  const setNamingRule = useCallback((rule: NamingRuleId) => {
    setAppState((current) =>
      bump(current, {
        firm: { ...current.firm, namingRule: rule },
      }),
    );
  }, []);

  const setRootFolder = useCallback((folder: string) => {
    setAppState((current) =>
      bump(current, {
        firm: { ...current.firm, rootFolder: folder },
      }),
    );
  }, []);

  const finishOnboarding = useCallback(() => {
    setAppState((current) =>
      bump(current, {
        firm: { ...current.firm, onboardingComplete: true },
      }),
    );
  }, []);

  const saveTemplate = useCallback((template: Template) => {
    setAppState((current) => {
      const exists = current.templates.some((item) => item.id === template.id);
      return bump(current, {
        templates: exists
          ? current.templates.map((item) => (item.id === template.id ? template : item))
          : [...current.templates, template],
        audit: [
          auditEntry("Template saved", `${template.name} · ${template.items.length} items`, current.firm.firmName),
          ...current.audit,
        ],
      });
    });
  }, []);

  const addClient = useCallback((input: NewClientInput) => {
    let created: Client | null = null;
    setAppState((current) => {
      const template =
        current.templates.find((item) => item.id === input.templateId) ?? current.templates[0];
      const tokenBase = slugify(input.name) || "client";
      const token = current.clients.some((client) => client.token === tokenBase)
        ? `${tokenBase}-${current.clients.length + 1}`
        : tokenBase;
      const client: Client = {
        id: createId("cli"),
        token,
        name: input.name.trim(),
        contactName: input.contactName.trim() || input.name.trim(),
        email: input.email.trim(),
        sms: input.sms.trim(),
        templateId: template.id,
        sendLabel: "Send 1st of month · Due 7th",
        dueDay: 7,
        dueDateIso: "2026-12-07",
        dueDateLabel: "Dec 7",
        nudgeDays: [current.firm.nudgeDay1, current.firm.nudgeDay3, current.firm.nudgeDay6],
        monthLabel: MONTH_LABEL,
        remindersPaused: false,
        lastNudgeLabel: "Auto-nudge Dec 6",
        requestSent: input.sendNow,
        items: template.items.map((slot) => ({
          id: createId("item"),
          name: slot.name,
          accepted: slot.accepted,
          status: "pending",
        })),
      };
      created = client;
      const origin = originNow();
      const email = buildEmailPreview(current.firm, client, origin, "initial");
      const messages: OutboxMessage[] = input.sendNow
        ? [
            {
              id: createId("msg"),
              clientId: client.id,
              channel: "email",
              subject: email.subject,
              body: email.body,
              missingItems: email.missing,
              sentAt: "Just now",
              kind: "initial",
            },
            ...(current.firm.smsEnabled && client.sms
              ? [
                  {
                    id: createId("msg"),
                    clientId: client.id,
                    channel: "sms" as const,
                    subject: "SMS request",
                    body: buildSmsPreview(current.firm, client, origin),
                    missingItems: email.missing,
                    sentAt: "Just now",
                    kind: "initial" as const,
                  },
                ]
              : []),
          ]
        : [];
      return bump(current, {
        clients: [client, ...current.clients],
        outbox: [...messages, ...current.outbox],
        firm: { ...current.firm, onboardingComplete: true },
        audit: [
          auditEntry(
            input.sendNow ? "Request sent" : "Client added",
            input.sendNow
              ? `December request sent to ${client.email}`
              : `${client.name} added to the close board`,
            current.firm.firmName,
            client.id,
          ),
          ...current.audit,
        ],
      });
    });
    if (!created) {
      throw new Error("Client could not be created");
    }
    return created;
  }, []);

  const sendNudge = useCallback((clientId: string) => {
    setAppState((current) => {
      const client = current.clients.find((item) => item.id === clientId);
      if (!client || uploadedCount(client) === client.items.length) return current;
      const origin = originNow();
      const email = buildEmailPreview(current.firm, client, origin, "nudge");
      const messages: OutboxMessage[] = [
        {
          id: createId("msg"),
          clientId: client.id,
          channel: "email",
          subject: email.subject,
          body: email.body,
          missingItems: email.missing,
          sentAt: "Just now",
          kind: "nudge",
        },
      ];
      if (current.firm.smsEnabled && client.sms) {
        messages.push({
          id: createId("msg"),
          clientId: client.id,
          channel: "sms",
          subject: "SMS reminder",
          body: buildSmsPreview(current.firm, client, origin),
          missingItems: email.missing,
          sentAt: "Just now",
          kind: "nudge",
        });
      }
      return bump(current, {
        clients: current.clients.map((item) =>
          item.id === clientId ? { ...item, lastNudgeLabel: "Nudge sent just now" } : item,
        ),
        outbox: [...messages, ...current.outbox],
        audit: [
          auditEntry(
            "Nudge sent",
            `Reminder sent for ${missingItems(client).length} missing items`,
            current.firm.firmName,
            client.id,
          ),
          ...current.audit,
        ],
      });
    });
  }, []);

  const uploadItem = useCallback((token: string, itemId: string, file: UploadInput) => {
    setAppState((current) => {
      const client = current.clients.find((item) => item.token === token);
      if (!client) return current;
      const nextItems = client.items.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: "uploaded" as const,
              reuploadNote: undefined,
              file: {
                originalName: file.originalName,
                extension: file.extension,
                kind: file.kind,
                sizeLabel: file.sizeLabel,
                uploadedAt: nowLabel(),
              },
            }
          : item,
      );
      const complete = nextItems.every((item) => item.status === "uploaded");
      return bump(current, {
        clients: current.clients.map((item) =>
          item.id === client.id
            ? {
                ...item,
                items: nextItems,
                remindersPaused: complete,
                lastNudgeLabel: complete ? "Reminders stopped" : item.lastNudgeLabel,
              }
            : item,
        ),
        audit: [
          auditEntry(
            complete ? "Close complete" : "File uploaded",
            complete
              ? `${client.name} uploaded every document. Reminders paused.`
              : `${client.items.find((item) => item.id === itemId)?.name ?? "Document"} saved to Drive`,
            client.contactName,
            client.id,
          ),
          ...current.audit,
        ],
      });
    });
  }, []);

  const requestReupload = useCallback((clientId: string, itemId: string, note: string) => {
    setAppState((current) => {
      const client = current.clients.find((item) => item.id === clientId);
      const target = client?.items.find((item) => item.id === itemId);
      if (!client || !target) return current;
      const nextClient: Client = {
        ...client,
        remindersPaused: false,
        lastNudgeLabel: "Re-upload requested",
        items: client.items.map((item) =>
          item.id === itemId
            ? { ...item, status: "pending", file: undefined, reuploadNote: note }
            : item,
        ),
      };
      const origin = originNow();
      const email = buildEmailPreview(
        current.firm,
        nextClient,
        origin,
        "reupload",
        target.name,
        note,
      );
      return bump(current, {
        clients: current.clients.map((item) => (item.id === clientId ? nextClient : item)),
        outbox: [
          {
            id: createId("msg"),
            clientId,
            channel: "email",
            subject: email.subject,
            body: email.body,
            missingItems: email.missing,
            sentAt: "Just now",
            kind: "reupload",
            itemId,
          },
          ...current.outbox,
        ],
        audit: [
          auditEntry(
            "Re-upload requested",
            `${target.name} reset to pending. ${note}`,
            current.firm.firmName,
            clientId,
          ),
          ...current.audit,
        ],
      });
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<FirmSettings>) => {
    setAppState((current) =>
      bump(current, {
        firm: { ...current.firm, ...patch },
        audit: [
          auditEntry("Settings saved", "Reminder copy, timing, or Drive settings updated", current.firm.firmName),
          ...current.audit,
        ],
      }),
    );
  }, []);

  const markPortalOpened = useCallback((token: string) => {
    setAppState((current) => {
      const client = current.clients.find((item) => item.token === token);
      if (!client) return current;
      const already = current.audit.some(
        (event) => event.clientId === client.id && event.action === "Portal opened",
      );
      if (already) return current;
      return bump(current, {
        audit: [
          auditEntry("Portal opened", `${client.contactName} opened the no-login checklist`, client.contactName, client.id),
          ...current.audit,
        ],
      });
    });
  }, []);

  const resetDemo = useCallback(() => {
    replaceAppState(createSeedState());
    showToast("Demo data restored");
  }, [showToast]);

  const value = useMemo<DocChaserContextValue>(
    () => ({
      state,
      hydrated,
      toast,
      showToast,
      signUp,
      enterWorkspace,
      connectDrive,
      setNamingRule,
      setRootFolder,
      finishOnboarding,
      saveTemplate,
      addClient,
      sendNudge,
      uploadItem,
      requestReupload,
      updateSettings,
      markPortalOpened,
      resetDemo,
    }),
    [
      state,
      hydrated,
      toast,
      showToast,
      signUp,
      enterWorkspace,
      connectDrive,
      setNamingRule,
      setRootFolder,
      finishOnboarding,
      saveTemplate,
      addClient,
      sendNudge,
      uploadItem,
      requestReupload,
      updateSettings,
      markPortalOpened,
      resetDemo,
    ],
  );

  return <DocChaserContext.Provider value={value}>{children}</DocChaserContext.Provider>;
}

export function useDocChaser(): DocChaserContextValue {
  const value = useContext(DocChaserContext);
  if (!value) {
    throw new Error("useDocChaser must be used within DocChaserProvider");
  }
  return value;
}
