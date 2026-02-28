"use client";

import { cn } from "@/lib/utils";
import { CSSProperties } from "react";

// ─── Base Skeleton ───────────────────────────────────────────────────────────

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200",
        className
      )}
      style={style}
    />
  );
}

// ─── Skeleton Card ───────────────────────────────────────────────────────────

export function SkeletonCard() {
  return (
    <div className="card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-6 w-32" />
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton Stats ──────────────────────────────────────────────────────────

export function SkeletonStats({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

// ─── Skeleton Table ──────────────────────────────────────────────────────────

interface SkeletonTableProps {
  rows?: number;
  columns?: number;
}

export function SkeletonTable({ rows = 5, columns = 6 }: SkeletonTableProps) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <tr key={rowIdx}>
                {Array.from({ length: columns }).map((_, colIdx) => (
                  <td key={colIdx} className="px-4 py-4">
                    <Skeleton 
                      className={cn(
                        "h-4",
                        colIdx === 0 ? "w-32" : "w-20"
                      )} 
                    />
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

// ─── Skeleton Chart ──────────────────────────────────────────────────────────

export function SkeletonChart({ height = "h-64" }: { height?: string }) {
  return (
    <div className={cn("card p-6", height)}>
      <div className="flex justify-between items-center mb-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>
      <div className="flex items-end justify-between gap-2 h-[calc(100%-60px)]">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex-1 flex flex-col justify-end">
            <Skeleton 
              className="w-full rounded-t-md" 
              style={{ height: `${30 + Math.random() * 60}%` }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Skeleton Form ───────────────────────────────────────────────────────────

export function SkeletonForm({ fields = 4 }: { fields?: number }) {
  return (
    <div className="card p-6 space-y-4 max-w-2xl">
      <Skeleton className="h-6 w-40 mb-4" />
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      ))}
      <div className="flex gap-3 pt-4">
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>
    </div>
  );
}

// ─── Skeleton Page ───────────────────────────────────────────────────────────

interface SkeletonPageProps {
  showStats?: boolean;
  showTable?: boolean;
  showSearch?: boolean;
  statsCount?: number;
  tableRows?: number;
  tableColumns?: number;
}

export function SkeletonPage({
  showStats = true,
  showTable = true,
  showSearch = true,
  statsCount = 4,
  tableRows = 5,
  tableColumns = 6,
}: SkeletonPageProps) {
  return (
    <div className="animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      {/* Stats */}
      {showStats && <SkeletonStats count={statsCount} />}

      {/* Search */}
      {showSearch && (
        <div className="mb-5 max-w-md">
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      )}

      {/* Table */}
      {showTable && <SkeletonTable rows={tableRows} columns={tableColumns} />}
    </div>
  );
}

// ─── Export all ──────────────────────────────────────────────────────────────

export default Skeleton;
