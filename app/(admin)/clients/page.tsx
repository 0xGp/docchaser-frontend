"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, PageHeader, TextInput } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { clientStatus, progressLabel, statusLabel } from "@/lib/status";
import type { Client } from "@/lib/types";
import type { ColumnDef } from "@tanstack/react-table";

export default function ClientsPage() {
  const router = useRouter();
  const { state } = useDocChaser();
  const [search, setSearch] = useState("");
  const query = useSimulatedQuery(["clients", state.revision], () => state.clients);

  const columns = useMemo<Array<ColumnDef<never, Client>>>(
    () => [
      { accessorKey: "name", header: "Client" },
      { accessorKey: "email", header: "Email" },
      {
        id: "progress",
        header: "Documents",
        accessorFn: (row) => progressLabel(row),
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
    ],
    [],
  );

  if (query.isLoading || !query.data) return <PageSkeleton />;

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Clients"
        subtitle="Each client gets a secure upload link — no account, no password."
        actions={<Button onClick={() => router.push("/clients/new")}>+ Add client</Button>}
      />
      <div className="mb-4 max-w-sm">
        <TextInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search clients"
        />
      </div>
      <DataTable
        data={query.data}
        columns={columns as never}
        globalFilter={search}
        onRowClick={(row) => router.push(`/clients/${row.id}`)}
      />
    </div>
  );
}
