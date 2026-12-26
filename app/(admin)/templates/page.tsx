"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DataTable } from "@/components/DataTable";
import { FileKindIcon } from "@/components/icons";
import { PageSkeleton } from "@/components/Skeleton";
import { Badge, Button, Card, Field, PageHeader, TextInput } from "@/components/ui";
import { useDocChaser } from "@/context/DocChaserContext";
import { useSimulatedQuery } from "@/hooks/useSimulatedQuery";
import { createId } from "@/lib/ids";
import { acceptedLabel } from "@/lib/naming";
import type { FileKind, Template, TemplateItem } from "@/lib/types";
import type { ColumnDef } from "@tanstack/react-table";

const ALL_KINDS: FileKind[] = ["pdf", "image", "spreadsheet"];

export default function TemplatesPage() {
  const router = useRouter();
  const { state, saveTemplate, showToast } = useDocChaser();
  const query = useSimulatedQuery(["templates", state.revision], () => state.templates);
  const [editing, setEditing] = useState<Template | null>(null);
  const [search, setSearch] = useState("");

  const columns = useMemo<Array<ColumnDef<never, Template>>>(
    () => [
      { accessorKey: "name", header: "Template" },
      {
        accessorKey: "description",
        header: "Details",
        cell: (info) => (
          <span className="text-[#6B7280]">{String(info.getValue() ?? "")}</span>
        ),
      },
      {
        id: "items",
        header: "Documents",
        accessorFn: (row) => row.items.length,
        cell: (info) => `${info.row.original.items.length} items`,
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: (info) => (
          <Button
            variant="ghost"
            onClick={(event) => {
              event.stopPropagation();
              setEditing(structuredClone(info.row.original));
            }}
          >
            Edit
          </Button>
        ),
      },
    ],
    [],
  );

  if (query.isLoading || !query.data) return <PageSkeleton />;

  const templates = query.data.filter((template) =>
    template.name.toLowerCase().includes(search.toLowerCase()),
  );

  function updateItem(index: number, patch: Partial<TemplateItem>) {
    if (!editing) return;
    const items = editing.items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    );
    setEditing({ ...editing, items });
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Checklist Templates"
        subtitle="Define once what standard monthly clients must send every close."
        actions={
          <>
            <Button
              variant="ghost"
              onClick={() =>
                setEditing({
                  id: createId("tpl"),
                  name: "New monthly pack",
                  description: "Reusable template",
                  items: [
                    {
                      id: createId("slot"),
                      name: "Bank Statement",
                      accepted: ["pdf", "image", "spreadsheet"],
                      required: true,
                    },
                  ],
                })
              }
            >
              + New template
            </Button>
            <Button onClick={() => router.push("/clients/new")}>
              Use Template for a Client →
            </Button>
          </>
        }
      />

      {!state.firm.onboardingComplete ? (
        <div className="mb-4 text-[12px] font-normal tracking-[0.04em] text-[#6B7280]">
          STEP 2 OF 3 · ONBOARDING
        </div>
      ) : null}

      <div className="mb-4 max-w-sm">
        <TextInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search templates"
        />
      </div>

      <DataTable
        data={templates}
        columns={columns as never}
        globalFilter={search}
        onRowClick={(row) => setEditing(structuredClone(row))}
      />

      {(templates[0] ? [templates.find((item) => item.id === "tpl-monthly-pack") ?? templates[0]] : []).map(
        (pack) => (
          <Card key={pack.id} className="mt-4 overflow-hidden">
            <div className="border-b border-[#E5E7EB] px-4 py-3">
              <div className="text-[16px] font-light">{pack.name}</div>
              <div className="text-[13px] font-normal text-[#6B7280]">
                {pack.items.length} required items · accepted formats in plain language
              </div>
            </div>
            {pack.items.map((item, index) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 px-4 py-3 ${
                  index < pack.items.length - 1 ? "border-b border-[#E5E7EB]" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-[12px] font-normal text-[#6B7280]">0{index + 1}</span>
                  <div>
                    <div className="text-[14px] font-normal">{item.name}</div>
                    <div className="text-[12px] font-normal text-[#6B7280]">
                      {acceptedLabel(item.accepted)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.accepted.map((kind) => (
                    <FileKindIcon key={kind} kind={kind} size={20} />
                  ))}
                  <Badge tone="lemon">Required</Badge>
                </div>
              </div>
            ))}
          </Card>
        ),
      )}

      {editing ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-[#111111]/20 animate-fade-in">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E5E7EB] bg-white p-6 animate-fade-up">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <div className="text-[22px] font-light">Edit template</div>
                <div className="text-[13px] font-normal text-[#6B7280]">
                  Accepted formats stay in plain language for clients.
                </div>
              </div>
              <Button variant="ghost" onClick={() => setEditing(null)}>
                Close
              </Button>
            </div>

            <div className="space-y-4">
              <Field label="Template name">
                <TextInput
                  value={editing.name}
                  onChange={(event) => setEditing({ ...editing, name: event.target.value })}
                />
              </Field>

              {editing.items.map((item, index) => (
                <Card key={item.id} className="p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[12px] font-normal text-[#6B7280]">0{index + 1}</span>
                    <button
                      type="button"
                      className="text-[12px] font-normal text-[#6B7280]"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          items: editing.items.filter((slot) => slot.id !== item.id),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                  <Field label="Document name">
                    <TextInput
                      value={item.name}
                      onChange={(event) => updateItem(index, { name: event.target.value })}
                    />
                  </Field>
                  <div className="mt-3 text-[12px] font-normal text-[#6B7280]">
                    {acceptedLabel(item.accepted)}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {ALL_KINDS.map((kind) => {
                      const on = item.accepted.includes(kind);
                      return (
                        <button
                          key={kind}
                          type="button"
                          onClick={() =>
                            updateItem(index, {
                              accepted: on
                                ? item.accepted.filter((value) => value !== kind)
                                : [...item.accepted, kind],
                            })
                          }
                          className={`inline-flex items-center gap-2 rounded-[10px] border px-2.5 py-1.5 text-[12px] font-normal text-[#111111] ${
                            on ? "border-[#D1D5DB] bg-[#F3F8A6]" : "border-[#E5E7EB] bg-white"
                          }`}
                        >
                          <FileKindIcon kind={kind} size={18} />
                          {kind === "pdf"
                            ? "PDF"
                            : kind === "image"
                              ? "Images (JPG, PNG)"
                              : "Spreadsheets (CSV, Excel)"}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              ))}

              <Button
                variant="soft"
                onClick={() =>
                  setEditing({
                    ...editing,
                    items: [
                      ...editing.items,
                      {
                        id: createId("slot"),
                        name: "Sales Tax Report",
                        accepted: ["pdf", "spreadsheet"],
                        required: true,
                      },
                    ],
                  })
                }
              >
                + Add document slot
              </Button>

              <div className="flex flex-wrap gap-2">
                <Badge tone="soft">Repeats monthly</Badge>
                <Badge>Due on the 7th</Badge>
                <Badge>Reminders Day 1 · 3 · 6</Badge>
              </div>

              <Button
                onClick={() => {
                  saveTemplate({
                    ...editing,
                    description: `Reusable template · ${editing.items.length} required items`,
                  });
                  setEditing(null);
                  showToast("Template saved");
                }}
              >
                Save template
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
