"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { FileKindIcon } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, PageHeader, TextArea } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { acceptedLabel, buildFileName, drivePath } from "@/lib/naming";
import { clientStatus, statusLabel, uploadedCount } from "@/lib/status";
import type { AuditEvent, ChecklistItem } from "@/lib/types";
import type { ColumnDef } from "@tanstack/react-table";

export default function ClientDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state, sendNudge, requestReupload, showToast } = useDocChaser();
  const query = useSimulatedQuery(["client", params.id, state.revision], () => ({
    client: state.clients.find((item) => item.id === params.id) ?? null,
    audit: state.audit.filter((event) => !event.clientId || event.clientId === params.id),
    firm: state.firm,
  }));
  const [preview, setPreview] = useState<ChecklistItem | null>(null);
  const [reupload, setReupload] = useState<ChecklistItem | null>(null);
  const [note, setNote] = useState("");

  const auditColumns = useMemo<Array<ColumnDef<never, AuditEvent>>>(
    () => [
      { accessorKey: "at", header: "When" },
      { accessorKey: "actor", header: "Who" },
      { accessorKey: "action", header: "Action" },
      {
        accessorKey: "detail",
        header: "Detail",
        cell: (info) => <span className="text-[#6B7280]">{String(info.getValue() ?? "")}</span>,
      },
    ],
    [],
  );

  if (query.isLoading || !query.data) return <PageSkeleton />;
  const { client, audit, firm } = query.data;
  if (!client) {
    return (
      <Card className="p-6">
        <div className="text-[16px] font-light">Client not found</div>
        <Button className="mt-4" onClick={() => router.push("/dashboard")}>
          Back to Overview
        </Button>
      </Card>
    );
  }

  const current = client;
  const status = clientStatus(current);

  function renamed(item: ChecklistItem) {
    if (!item.file) return "Waiting on client";
    return buildFileName(
      firm.namingRule,
      current.name,
      current.monthLabel,
      item.name,
      item.file.extension,
    );
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-2 text-[12px] font-normal text-[#6B7280]">
        <Link href="/dashboard">← Overview</Link> / Client Detail
      </div>
      <PageHeader
        title={`${current.name} · ${current.monthLabel}`}
        subtitle={`${uploadedCount(current)} of ${current.items.length} documents · ${statusLabel(status)}`}
        actions={
          <>
            <Button
              variant="ghost"
              onClick={async () => {
                await navigator.clipboard.writeText(`${window.location.origin}/c/${current.token}`);
                showToast("Magic link copied");
              }}
            >
              Copy Magic Link
            </Button>
            <Button
              variant="ghost"
              onClick={() => router.push(`/outbox?client=${current.token}`)}
            >
              Preview reminder
            </Button>
            <Button
              disabled={status === "complete"}
              onClick={() => {
                sendNudge(current.id);
                showToast("Manual nudge sent");
              }}
            >
              Send Manual Nudge
            </Button>
          </>
        }
      />

      <Card className="mb-5 overflow-hidden">
        {current.items.map((item, index) => (
          <div
            key={item.id}
            className={`flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between ${
              index < current.items.length - 1 ? "border-b border-[#E5E7EB]" : ""
            }`}
          >
            <div className="flex items-start gap-3">
              <FileKindIcon kind={item.file?.kind ?? item.accepted[0] ?? "pdf"} />
              <div>
                <div className="text-[14px] font-normal">{item.name}</div>
                <div className="text-[12px] font-normal text-[#6B7280]">{renamed(item)}</div>
                <div className="mt-1 text-[12px] font-normal text-[#9CA3AF]">
                  {acceptedLabel(item.accepted)}
                </div>
                {item.reuploadNote ? (
                  <div className="mt-1 text-[12px] font-normal text-[#6B7280]">
                    Re-upload note: {item.reuploadNote}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {item.status === "uploaded" ? (
                <>
                  <Badge tone="lemon">In Drive</Badge>
                  <Button variant="ghost" onClick={() => setPreview(item)}>
                    Open file details
                  </Button>
                  <Button variant="ghost" onClick={() => setReupload(item)}>
                    Request Re-upload
                  </Button>
                </>
              ) : (
                <Badge>Pending</Badge>
              )}
            </div>
          </div>
        ))}
      </Card>

      <div className="mb-3 text-[16px] font-light">Audit Log</div>
      <DataTable data={audit} columns={auditColumns as never} emptyLabel="No audit events yet." />

      {preview?.file ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#111111]/20 px-4 animate-fade-in">
          <Card className="w-full max-w-lg p-6 animate-fade-up">
            <div className="text-[18px] font-light">File details</div>
            <div className="mt-4 space-y-2 text-[13px] font-normal">
              <div>Document: {preview.name}</div>
              <div>Original: {preview.file.originalName}</div>
              <div>Renamed: {renamed(preview)}</div>
              <div>Size: {preview.file.sizeLabel}</div>
              <div>Uploaded: {preview.file.uploadedAt}</div>
              <div className="text-[#6B7280]">
                {drivePath(firm.rootFolder || "My Drive / Clients", current.name, current.monthLabel, renamed(preview))}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setPreview(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  showToast("Opened in Drive");
                  setPreview(null);
                }}
              >
                Open in Drive
              </Button>
            </div>
          </Card>
        </div>
      ) : null}

      {reupload ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-[#111111]/20 animate-fade-in">
          <div className="h-full w-full max-w-md border-l border-[#E5E7EB] bg-white p-6 animate-fade-up">
            <div className="text-[20px] font-light">Request Re-upload</div>
            <p className="mt-2 text-[13px] font-normal text-[#6B7280]">
              {reupload.name} will return to pending, and a targeted re-upload link will be logged.
            </p>
            <div className="mt-4">
              <TextArea
                rows={4}
                value={note}
                placeholder="This scan is too blurry to read. Please upload a clearer copy."
                onChange={(event) => setNote(event.target.value)}
              />
            </div>
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => {
                  requestReupload(current.id, reupload.id, note.trim() || "Please upload a clearer copy.");
                  setReupload(null);
                  showToast("Re-upload requested");
                }}
              >
                Send re-upload request
              </Button>
              <Button variant="ghost" onClick={() => setReupload(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
