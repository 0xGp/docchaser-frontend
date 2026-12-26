import { missingItems, uploadedCount } from "./status";
import type { Client, FirmSettings } from "./types";

export function firstName(contactName: string): string {
  return contactName.trim().split(/\s+/)[0] || contactName;
}

export function fillTemplate(
  template: string,
  values: Record<string, string>,
): string {
  return template.replace(/\{([A-Za-z]+)\}/g, (_, key: string) => values[key] ?? "");
}

export function joinNames(names: string[]): string {
  if (names.length === 0) return "nothing else";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export function missingListText(client: Client): string {
  return joinNames(missingItems(client).map((item) => item.name));
}

export function portalPath(client: Client, itemId?: string): string {
  if (itemId) return `/c/${client.token}?item=${encodeURIComponent(itemId)}`;
  return `/c/${client.token}`;
}

export function buildEmailPreview(
  firm: FirmSettings,
  client: Client,
  origin: string,
  kind: "initial" | "nudge" | "reupload" = "nudge",
  itemName?: string,
  note?: string,
): { subject: string; body: string; missing: string[] } {
  const missing = missingItems(client).map((item) => item.name);
  const link = `${origin}${portalPath(client)}`;
  const uploaded = client.items
    .filter((item) => item.status === "uploaded")
    .map((item) => item.name);

  if (missing.length === 0 && kind !== "reupload") {
    return {
      subject: `${client.monthLabel} documents received`,
      body: `Hi ${firstName(client.contactName)}, thank you — we received every ${client.monthLabel} document. Automatic reminders have stopped. You can reopen your checklist anytime: ${link}`,
      missing: [],
    };
  }

  if (kind === "reupload" && itemName) {
    return {
      subject: `Please re-upload ${itemName}`,
      body: `Hi ${firstName(client.contactName)}, we need a clearer copy of ${itemName}${
        note ? ` — ${note}` : ""
      }. Tap here to upload again (no login needed): ${link}`,
      missing: [itemName],
    };
  }

  if (kind === "initial" || uploadedCount(client) === 0) {
    return {
      subject: `${client.monthLabel} documents requested`,
      body: `Hi ${firstName(client.contactName)}, please upload ${client.items.length} documents for your ${client.monthLabel} close by ${client.dueDateLabel}. Tap here to upload (no login needed): ${link}`,
      missing: client.items.map((item) => item.name),
    };
  }

  const thanks =
    uploaded.length > 0
      ? `Thanks for sending your ${joinNames(uploaded)}. We are just waiting on:`
      : "quick reminder — we still need:";

  const body = fillTemplate(firm.emailCopy, {
    ClientFirstName: firstName(client.contactName),
    MissingList: missingListText(client),
    Month: client.monthLabel,
    MagicLink: link,
  });

  return {
    subject: `${missing.length} file${missing.length === 1 ? "" : "s"} left for ${client.monthLabel} close`,
    body: `${body}\n\n${thanks}\n${missing.map((name) => `• ${name}`).join("\n")}`,
    missing,
  };
}

export function buildSmsPreview(
  firm: FirmSettings,
  client: Client,
  origin: string,
): string {
  const link = `${origin}${portalPath(client)}`;
  if (missingItems(client).length === 0) {
    return `Hi ${firstName(client.contactName)}, thank you — Miller Bookkeeping received every ${client.monthLabel} document. Reminders have stopped.`;
  }
  return fillTemplate(firm.smsCopy, {
    ClientFirstName: firstName(client.contactName),
    MissingList: missingListText(client),
    Month: client.monthLabel,
    MagicLink: link,
  });
}
