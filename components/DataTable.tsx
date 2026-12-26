"use client";

import {
  columnFilteringFeature,
  createFilteredRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

export function DataTable<T extends RowData>({
  data,
  columns,
  globalFilter,
  emptyLabel = "No rows match this view.",
  onRowClick,
}: {
  data: T[];
  columns: Array<ColumnDef<typeof features, T>>;
  globalFilter?: string;
  emptyLabel?: string;
  onRowClick?: (row: T) => void;
}) {
  const [sorting, setSorting] = useState<Array<{ id: string; desc: boolean }>>([]);
  const stableData = useMemo(() => data, [data]);

  const table = useTable({
    features,
    columns,
    data: stableData,
    state: {
      sorting,
      globalFilter: globalFilter ?? "",
    },
    onSortingChange: setSorting,
  });

  return (
    <div className="overflow-x-auto rounded-[12px] border border-[#E5E7EB] bg-white">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id} className="border-b border-[#E5E7EB]">
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    className="px-4 py-3 text-[12px] font-normal text-[#6B7280]"
                  >
                    {header.isPlaceholder ? null : header.column.getCanSort() ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-[12px] font-normal text-[#6B7280]"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <table.FlexRender header={header} />
                        <span className="text-[#9CA3AF]">
                          {sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : ""}
                        </span>
                      </button>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-[13px] font-normal text-[#6B7280]"
              >
                {emptyLabel}
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={`border-b border-[#E5E7EB] last:border-b-0 ${
                  onRowClick ? "cursor-pointer hover:bg-[#FAFCE0]" : ""
                }`}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3.5 text-[13px] font-normal text-[#111111]">
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
