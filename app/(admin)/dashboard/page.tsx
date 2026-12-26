"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { GoogleDriveLogo, OneDriveLogo } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, PageHeader, ProgressBar, TextInput } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { CLOSE_TITLE } from "@/lib/naming";
import {
  clientStatus,
  driveSyncStatus,
  nextReminderLabel,
  progressLabel,
  statusLabel,
  uploadedCount,
} from "@/lib/status";
import type { Client, ClientCloseStatus } from "@/lib/types";
import type { ColumnDef } from "@tanstack/react-table";

type Filter = "all" | ClientCloseStatus;

export default function DashboardPage() {
  const router = useRouter();
  const { state, sendNudge, showToast } = useDocChaser();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const query = useSimulatedQuery(["dashboard", state.revision], () => state.clients);

  const columns = useMemo<Array<ColumnDef<never, Client>>>(
    () => [
      {
        accessorKey: "name",
        header: "Client",
        cell: (info) => <span className="font-normal">{info.row.original.name}</span>,
      },
      {
        id: "documents",
        header: "Documents",
        accessorFn: (row) => progressLabel(row),
        cell: (info) => (
          <span className="text-[#6B7280]">{progressLabel(info.row.original)}</span>
        ),
      },
      {
        id: "progress",
        header: "Progress",
        accessorFn: (row) => uploadedCount(row) / Math.max(row.items.length, 1),
        cell: (info) => {
          const client = info.row.original;
          const pct = (uploadedCount(client) / Math.max(client.items.length, 1)) * 100;
          return (
            <div className="w-32">
              <ProgressBar value={pct} />
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        accessorFn: (row) => statusLabel(clientStatus(row)),
        cell: (info) => {
          const status = clientStatus(info.row.original);
          return (
            <Badge tone={status === "complete" ? "lemon" : status === "in_progress" ? "soft" : "plain"}>
              {statusLabel(status)}
            </Badge>
          );
        },
      },
      {
        id: "reminder",
        header: "Next reminder",
        accessorFn: (row) => nextReminderLabel(row),
        cell: (info) => (
          <span className="text-[#6B7280]">{nextReminderLabel(info.row.original)}</span>
        ),
      },
      {
        id: "drive",
        header: "Drive sync",
        accessorFn: (row) => driveSyncStatus(row),
        cell: (info) => {
          const sync = driveSyncStatus(info.row.original);
          const label = sync === "synced" ? "Synced" : sync === "syncing" ? "Syncing" : "Waiting";
          return (
            <span className="inline-flex items-center gap-2 text-[#6B7280]">
              {state.firm.driveProvider === "onedrive" ? (
                <OneDriveLogo size={16} />
              ) : (
                <GoogleDriveLogo size={16} />
              )}
              {label}
            </span>
          );
        },
      },
      {
        id: "nudge",
        header: "",
        enableSorting: false,
        cell: (info) => {
          const client = info.row.original;
          const complete = clientStatus(client) === "complete";
          return (
            <Button
              variant="ghost"
              disabled={complete}
              onClick={(event) => {
                event.stopPropagation();
                sendNudge(client.id);
                showToast(`Nudge sent to ${client.name}`);
              }}
            >
              Send Nudge
            </Button>
          );
        },
      },
    ],
    [sendNudge, showToast, state.firm.driveProvider],
  );

  if (query.isLoading || !query.data) return <PageSkeleton />;

  const clients = query.data;
  const counts = {
    complete: clients.filter((client) => clientStatus(client) === "complete").length,
    in_progress: clients.filter((client) => clientStatus(client) === "in_progress").length,
    overdue: clients.filter((client) => clientStatus(client) === "overdue").length,
  };
  const rows = clients.filter((client) => filter === "all" || clientStatus(client) === filter);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title={CLOSE_TITLE}
        subtitle={`${clients.length} clients · requests sent December 1 · due December 7`}
        actions={
          <Button onClick={() => router.push("/clients/new")}>+ New Request</Button>
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-3">
        {(
          [
            ["complete", "Complete", counts.complete, true],
            ["in_progress", "In Progress", counts.in_progress, false],
            ["overdue", "Overdue", counts.overdue, false],
          ] as const
        ).map(([key, label, value, highlight]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(filter === key ? "all" : key)}
            className="text-left"
          >
            <Card className={`p-4 ${highlight || filter === key ? "bg-[#FAFCE0]" : ""}`}>
              <div className="text-[28px] font-light tracking-[-0.03em]">{value}</div>
              <div className="text-[13px] font-normal text-[#6B7280]">{label}</div>
            </Card>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All"],
              ["complete", "Complete"],
              ["in_progress", "In Progress"],
              ["overdue", "Overdue"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border px-3 py-1 text-[12px] font-normal text-[#111111] ${
                filter === key ? "border-[#D1D5DB] bg-[#F3F8A6]" : "border-[#E5E7EB] bg-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <TextInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search clients"
          />
        </div>
      </div>

      <DataTable
        data={rows}
        columns={columns as never}
        globalFilter={search}
        onRowClick={(row) => router.push(`/clients/${row.id}`)}
      />
    </div>
  );
}
