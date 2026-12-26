import type { FileKind, NamingRuleId } from "./types";

export const MONTH_LABEL = "Dec 2026";
export const CLOSE_TITLE = "December 2026 Close";
export const DEMO_TODAY_ISO = "2026-12-05";
export const DEMO_TODAY_LABEL = "December 5, 2026";

export const NAMING_RULES: Array<{
  id: NamingRuleId;
  label: string;
  example: string;
}> = [
  {
    id: "client-date-doc",
    label: "Client Name - Date - Document Name",
    example: "Apex Plumbing - Dec 2026 - Amex Statement.pdf",
  },
  {
    id: "date-doc",
    label: "Date of Document - Name of Document",
    example: "Dec 2026 - Amex Statement.pdf",
  },
  {
    id: "client-doc-date",
    label: "Client Name - Document Name - Date",
    example: "Apex Plumbing - Amex Statement - Dec 2026.pdf",
  },
];

export function namingRuleLabel(id: NamingRuleId): string {
  return NAMING_RULES.find((rule) => rule.id === id)?.label ?? NAMING_RULES[0].label;
}

export function shortDocumentName(documentName: string): string {
  return documentName
    .replace(/ Credit Card Statement$/i, " Statement")
    .replace(/ Bank Statement$/i, " Statement")
    .replace(/ Summary$/i, "")
    .trim();
}

export function buildFileName(
  rule: NamingRuleId,
  clientName: string,
  monthLabel: string,
  documentName: string,
  extension: string,
): string {
  const doc = shortDocumentName(documentName);
  const ext = extension.replace(/^\./, "").toLowerCase() || "pdf";
  if (rule === "date-doc") {
    return `${monthLabel} - ${doc}.${ext}`;
  }
  if (rule === "client-doc-date") {
    return `${clientName} - ${doc} - ${monthLabel}.${ext}`;
  }
  return `${clientName} - ${monthLabel} - ${doc}.${ext}`;
}

export function acceptedLabel(kinds: FileKind[]): string {
  const parts: string[] = [];
  if (kinds.includes("pdf")) parts.push("PDF");
  if (kinds.includes("image")) parts.push("Images (JPG, PNG)");
  if (kinds.includes("spreadsheet")) parts.push("Spreadsheets (CSV, Excel)");
  if (parts.length === 0) return "Accepted: PDF, Images (JPG, PNG), or Spreadsheets (CSV, Excel)";
  if (parts.length === 1) return `Accepted: ${parts[0]}`;
  if (parts.length === 2) return `Accepted: ${parts[0]} or ${parts[1]}`;
  return `Accepted: ${parts[0]}, ${parts[1]}, or ${parts[2]}`;
}

export function kindFromFileName(fileName: string): FileKind | null {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "pdf";
  if (ext === "jpg" || ext === "jpeg" || ext === "png") return "image";
  if (ext === "csv" || ext === "xls" || ext === "xlsx") return "spreadsheet";
  return null;
}

export function extensionFromFileName(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "pdf";
  if (ext === "jpeg") return "jpg";
  return ext;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function drivePath(
  rootFolder: string,
  clientName: string,
  monthLabel: string,
  fileName: string,
): string {
  return `${rootFolder} / ${clientName} / ${monthLabel} / ${fileName}`;
}
