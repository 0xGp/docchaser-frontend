import { MONTH_LABEL } from "./naming";
import type { AppState, ChecklistItem, Client, Template, UploadedFile } from "./types";

const PACK_ID = "tpl-monthly-pack";

function file(
  originalName: string,
  extension: string,
  kind: UploadedFile["kind"],
  sizeLabel: string,
  uploadedAt: string,
): UploadedFile {
  return { originalName, extension, kind, sizeLabel, uploadedAt };
}

function item(
  id: string,
  name: string,
  accepted: ChecklistItem["accepted"],
  uploaded?: UploadedFile,
): ChecklistItem {
  return {
    id,
    name,
    accepted,
    status: uploaded ? "uploaded" : "pending",
    file: uploaded,
  };
}

const monthlyItems = [
  {
    id: "slot-chase",
    name: "Chase Bank Statement",
    accepted: ["pdf", "image", "spreadsheet"] as ChecklistItem["accepted"],
    required: true,
  },
  {
    id: "slot-amex",
    name: "Amex Credit Card Statement",
    accepted: ["pdf", "spreadsheet"] as ChecklistItem["accepted"],
    required: true,
  },
  {
    id: "slot-payroll",
    name: "Payroll Summary",
    accepted: ["pdf"] as ChecklistItem["accepted"],
    required: true,
  },
  {
    id: "slot-receipts",
    name: "Vendor Receipts",
    accepted: ["pdf", "image"] as ChecklistItem["accepted"],
    required: true,
  },
];

export const MONTHLY_TEMPLATE: Template = {
  id: PACK_ID,
  name: "Monthly Bookkeeping Pack",
  description: "Reusable template · 4 required items",
  items: monthlyItems,
};

function clientItems(
  prefix: string,
  uploaded: Partial<Record<"chase" | "amex" | "payroll" | "receipts", UploadedFile>>,
): ChecklistItem[] {
  return [
    item(`${prefix}-chase`, "Chase Bank Statement", ["pdf", "image", "spreadsheet"], uploaded.chase),
    item(`${prefix}-amex`, "Amex Credit Card Statement", ["pdf", "spreadsheet"], uploaded.amex),
    item(`${prefix}-payroll`, "Payroll Summary", ["pdf"], uploaded.payroll),
    item(`${prefix}-receipts`, "Vendor Receipts", ["pdf", "image"], uploaded.receipts),
  ];
}

function makeClient(
  partial: Omit<
    Client,
    | "templateId"
    | "sendLabel"
    | "nudgeDays"
    | "monthLabel"
    | "requestSent"
    | "dueDay"
    | "dueDateIso"
    | "dueDateLabel"
  > &
    Partial<Pick<Client, "dueDay" | "dueDateIso" | "dueDateLabel">>,
): Client {
  return {
    templateId: PACK_ID,
    sendLabel: "Send 1st of month · Due 7th",
    nudgeDays: [1, 3, 6],
    monthLabel: MONTH_LABEL,
    requestSent: true,
    dueDay: 7,
    dueDateIso: "2026-12-07",
    dueDateLabel: "Dec 7",
    ...partial,
  };
}

export function createSeedState(): AppState {
  const clients: Client[] = [
    makeClient({
      id: "cli-apex",
      token: "apex-plumbing",
      name: "Apex Plumbing",
      contactName: "Mike Alvarez",
      email: "mike@apexplumbing.com",
      sms: "+1 (512) 555-0194",
      remindersPaused: false,
      lastNudgeLabel: "Auto-nudge Dec 6",
      items: clientItems("apex", {
        chase: file("Chase_Nov_export.pdf", "pdf", "pdf", "248 KB", "Dec 2, 2026 · 9:14 AM"),
        payroll: file("payroll_summary.pdf", "pdf", "pdf", "188 KB", "Dec 2, 2026 · 4:02 PM"),
      }),
    }),
    makeClient({
      id: "cli-harbor",
      token: "harbor-cafe",
      name: "Harbor Cafe",
      contactName: "Lena Cho",
      email: "lena@harborcafe.com",
      sms: "+1 (512) 555-0142",
      remindersPaused: true,
      lastNudgeLabel: "Reminders stopped",
      items: clientItems("harbor", {
        chase: file("harbor_chase.pdf", "pdf", "pdf", "190 KB", "Dec 1, 2026 · 11:20 AM"),
        amex: file("harbor_amex.pdf", "pdf", "pdf", "166 KB", "Dec 1, 2026 · 11:22 AM"),
        payroll: file("harbor_payroll.pdf", "pdf", "pdf", "88 KB", "Dec 2, 2026 · 8:05 AM"),
        receipts: file("harbor_receipts.pdf", "pdf", "pdf", "2.4 MB", "Dec 3, 2026 · 3:41 PM"),
      }),
    }),
    makeClient({
      id: "cli-northstar",
      token: "northstar-hvac",
      name: "Northstar HVAC",
      contactName: "Owen Blake",
      email: "owen@northstarhvac.com",
      sms: "+1 (512) 555-0177",
      dueDay: 4,
      dueDateIso: "2026-12-04",
      dueDateLabel: "Dec 7",
      remindersPaused: false,
      lastNudgeLabel: "Past due (Dec 7)",
      items: clientItems("northstar", {
        chase: file("ns_chase.csv", "csv", "spreadsheet", "42 KB", "Dec 2, 2026 · 10:18 AM"),
      }),
    }),
    makeClient({
      id: "cli-summit",
      token: "summit-dental",
      name: "Summit Dental",
      contactName: "Priya Shah",
      email: "priya@summitdental.com",
      sms: "+1 (512) 555-0118",
      remindersPaused: true,
      lastNudgeLabel: "Reminders stopped",
      items: clientItems("summit", {
        chase: file("summit_chase.pdf", "pdf", "pdf", "210 KB", "Dec 1, 2026 · 2:10 PM"),
        amex: file("summit_amex.xlsx", "xlsx", "spreadsheet", "64 KB", "Dec 1, 2026 · 2:12 PM"),
        payroll: file("summit_payroll.pdf", "pdf", "pdf", "91 KB", "Dec 2, 2026 · 9:00 AM"),
        receipts: file("summit_receipts.png", "png", "image", "1.8 MB", "Dec 2, 2026 · 5:33 PM"),
      }),
    }),
    makeClient({
      id: "cli-cedar",
      token: "cedar-cafe",
      name: "Cedar & Co. Café",
      contactName: "Noah Ellis",
      email: "noah@cedarcafe.com",
      sms: "+1 (512) 555-0160",
      remindersPaused: false,
      lastNudgeLabel: "Auto-nudge Dec 6",
      items: clientItems("cedar", {
        chase: file("cedar_chase.pdf", "pdf", "pdf", "176 KB", "Dec 1, 2026 · 4:44 PM"),
        amex: file("cedar_amex.pdf", "pdf", "pdf", "154 KB", "Dec 2, 2026 · 1:09 PM"),
        payroll: file("cedar_payroll.pdf", "pdf", "pdf", "73 KB", "Dec 3, 2026 · 10:27 AM"),
      }),
    }),
    makeClient({
      id: "cli-fox",
      token: "fox-logistics",
      name: "Fox Logistics",
      contactName: "Hannah Fox",
      email: "hannah@foxlogistics.com",
      sms: "+1 (512) 555-0133",
      dueDay: 4,
      dueDateIso: "2026-12-04",
      dueDateLabel: "Dec 7",
      remindersPaused: false,
      lastNudgeLabel: "Past due (Dec 7)",
      items: clientItems("fox", {}),
    }),
  ];

  return {
    revision: 1,
    firm: {
      firmName: "Miller Bookkeeping LLC",
      workEmail: "sarah@millerbookkeeping.co",
      signedIn: false,
      onboardingComplete: false,
      driveProvider: null,
      driveEmail: "",
      rootFolder: "My Drive / Clients",
      namingRule: "client-date-doc",
      smsEnabled: true,
      emailCopy:
        "Hi {ClientFirstName}, quick reminder—we still need {MissingList} to close {Month}. Tap here to upload (no login needed): {MagicLink}",
      smsCopy:
        "Hi {ClientFirstName}, Miller Bookkeeping still needs {MissingList} for {Month}. Upload here (no login): {MagicLink}",
      nudgeDay1: 1,
      nudgeDay3: 3,
      nudgeDay6: 6,
      planName: "Founding Firm",
      planPrice: "$49/mo unlimited",
    },
    templates: [
      MONTHLY_TEMPLATE,
      {
        id: "tpl-sales-tax",
        name: "Sales Tax Add-On",
        description: "Optional pack · 2 required items",
        items: [
          {
            id: "slot-sales",
            name: "Sales Tax Report",
            accepted: ["pdf", "spreadsheet"],
            required: true,
          },
          {
            id: "slot-loan",
            name: "Loan Statement",
            accepted: ["pdf"],
            required: true,
          },
        ],
      },
    ],
    clients,
    audit: [
      {
        id: "aud-4",
        at: "Dec 3, 2026 · 9:00 AM",
        clientId: "cli-apex",
        actor: "DocChaser",
        action: "Nudge scheduled",
        detail: "Day 3 nudge queued for 2 missing items",
      },
      {
        id: "aud-3",
        at: "Dec 2, 2026 · 4:02 PM",
        clientId: "cli-apex",
        actor: "Mike Alvarez",
        action: "File uploaded",
        detail: "Payroll Summary saved to Drive",
      },
      {
        id: "aud-2",
        at: "Dec 2, 2026 · 9:14 AM",
        clientId: "cli-apex",
        actor: "Mike Alvarez",
        action: "File uploaded",
        detail: "Chase Bank Statement saved to Drive",
      },
      {
        id: "aud-1",
        at: "Dec 1, 2026 · 9:00 AM",
        clientId: "cli-apex",
        actor: "DocChaser",
        action: "Request sent",
        detail: "December request and upload link sent to mike@apexplumbing.com",
      },
      {
        id: "aud-5",
        at: "Dec 1, 2026 · 9:00 AM",
        actor: "DocChaser",
        action: "Monthly send",
        detail: "December requests sent to 6 clients",
      },
    ],
    outbox: [
      {
        id: "msg-apex-email",
        clientId: "cli-apex",
        channel: "email",
        subject: "2 files left for Dec 2026 close",
        body: "Hi Mike, thanks for sending your Chase Bank Statement and Payroll Summary. We are just waiting on Amex Credit Card Statement and Vendor Receipts.",
        missingItems: ["Amex Credit Card Statement", "Vendor Receipts"],
        sentAt: "Today 9:00 AM",
        kind: "nudge",
      },
      {
        id: "msg-apex-sms",
        clientId: "cli-apex",
        channel: "sms",
        subject: "SMS reminder",
        body: "Hi Mike, Miller Bookkeeping still needs Amex Credit Card Statement and Vendor Receipts for Dec 2026. Upload here (no login).",
        missingItems: ["Amex Credit Card Statement", "Vendor Receipts"],
        sentAt: "Today 9:00 AM",
        kind: "nudge",
      },
    ],
  };
}

export const STORAGE_KEY = "docchaser-demo-v1";
