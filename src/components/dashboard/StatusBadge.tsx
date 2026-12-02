"use client";

import React from "react";
import { ItemStatus } from "@/lib/lpu-constants";

const STATUS_STYLES: Record<ItemStatus, string> = {
  "Pending Deposit":
    "bg-amber-100 text-amber-900 border-amber-300",
  "Available at Security":
    "bg-emerald-100 text-emerald-900 border-emerald-300",
  "Claim Requested":
    "bg-sky-100 text-sky-900 border-sky-300",
  "Verification Successful":
    "bg-indigo-100 text-indigo-900 border-indigo-300",
  Collected:
    "bg-slate-200 text-slate-800 border-slate-300",
  Closed:
    "bg-slate-100 text-slate-600 border-slate-300",
};

export function StatusBadge({ status }: { status: ItemStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${
        STATUS_STYLES[status]
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "Available at Security"
            ? "bg-emerald-600"
            : status === "Pending Deposit"
            ? "bg-amber-600"
            : status === "Verification Successful"
            ? "bg-indigo-600"
            : status === "Claim Requested"
            ? "bg-sky-600"
            : "bg-slate-500"
        }`}
      />
      {status}
    </span>
  );
}
