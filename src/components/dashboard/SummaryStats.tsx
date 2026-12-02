"use client";

import React from "react";
import { PackageCheck, Shield, CheckCircle2 } from "lucide-react";
import { PublicItemView } from "@/lib/types";

export function SummaryStats({ items }: { items: PublicItemView[] }) {
  const totalAvailable = items.filter(
    (i) => i.status !== "Collected" && i.status !== "Closed"
  ).length;
  const atSecurity = items.filter(
    (i) =>
      i.deposit_status === "in_custody" &&
      i.status !== "Collected" &&
      i.status !== "Closed"
  ).length;
  const collected = items.filter((i) => i.status === "Collected").length;

  const stats = [
    {
      label: "Total Active / Available",
      value: totalAvailable,
      hint: "Across LPU blocks",
      icon: PackageCheck,
      accent: "bg-navy-900 text-white",
      cardBg: "bg-white border-slatebrand-200",
    },
    {
      label: "Currently at Security",
      value: atSecurity,
      hint: "Verified desk custody",
      icon: Shield,
      accent: "bg-emerald-600 text-white",
      cardBg: "bg-white border-emerald-200",
    },
    {
      label: "Successfully Collected",
      value: collected,
      hint: "PIN-verified handovers",
      icon: CheckCircle2,
      accent: "bg-sky-700 text-white",
      cardBg: "bg-white border-slatebrand-200",
    },
  ];

  return (
    <section aria-label="LPU Campus Summary" className="grid grid-cols-3 gap-2.5 sm:gap-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className={`rounded-2xl border ${stat.cardBg} p-3 sm:p-4 shadow-card flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5`}
          >
            <div
              className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl ${stat.accent} flex items-center justify-center shrink-0`}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-extrabold text-navy-900 leading-none">
                {stat.value}
              </p>
              <p className="text-[11px] sm:text-xs font-bold text-slatebrand-700 mt-1 leading-tight">
                {stat.label}
              </p>
              <p className="hidden sm:block text-[11px] text-slatebrand-500 mt-0.5">
                {stat.hint}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
