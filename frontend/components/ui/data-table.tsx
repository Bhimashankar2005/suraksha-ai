"use client";

import React from "react";
import { Skeleton } from "./skeleton";
import { EmptyState } from "./empty-state";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  render?: (row: T, index: number) => React.ReactNode;
  className?: string;
  mobileCardLabel?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  loading = false,
  emptyTitle = "No records found",
  emptyDescription = "There are currently no items to display in this list.",
  emptyAction,
  onRowClick,
  className,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div className="space-y-3 p-4">
        <Skeleton height={44} className="rounded-xl" />
        <Skeleton height={52} className="rounded-xl" />
        <Skeleton height={52} className="rounded-xl" />
        <Skeleton height={52} className="rounded-xl" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        className={className}
      />
    );
  }

  return (
    <div className={cn("w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10", className)}>
      {/* Desktop & Tablet Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 dark:bg-[#101827] border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase text-[11px]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={cn("px-4 sm:px-6 py-3.5", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/5 bg-white dark:bg-[#151F30]">
            {data.map((row, idx) => (
              <tr
                key={row.id || idx}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "transition-colors duration-100",
                  onRowClick
                    ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5"
                    : "hover:bg-slate-50/50 dark:hover:bg-white/[0.02]"
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-4 sm:px-6 py-3.5 text-slate-800 dark:text-slate-200", col.className)}>
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

