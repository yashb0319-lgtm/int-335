"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  PlusCircle,
  MapPin,
  Shield,
  Calendar,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { useCampus } from "@/lib/CampusContext";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { formatLpuDateTime } from "@/components/dashboard/ItemCard";

export default function MyReportsPage() {
  const { myReportItems } = useCampus();
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({});

  function togglePin(id: string) {
    setRevealedPins((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl border border-slatebrand-200 p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-700">
            <FileText className="w-4 h-4" />
            <span>Device-Persisted Reports</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950 mt-1">
            My LPU Found Item Reports
          </h1>
          <p className="text-xs sm:text-sm text-slatebrand-600 mt-1">
            Items reported from this browser/device. Track security custody status and view your private 4-digit handover PIN.
          </p>
        </div>
        <Link
          href="/report"
          className="min-h-[46px] px-5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold flex items-center justify-center gap-2 shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Found Report</span>
        </Link>
      </div>

      {myReportItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slatebrand-200 p-10 text-center shadow-card space-y-3">
          <FileText className="w-10 h-10 text-slatebrand-400 mx-auto" />
          <h2 className="text-base font-bold text-navy-900">
            No reports created from this device yet
          </h2>
          <p className="text-xs sm:text-sm text-slatebrand-600 max-w-md mx-auto">
            When you report a found item at LPU, it appears here immediately with its Report ID, security desk status, and private 4-digit custody PIN.
          </p>
          <Link
            href="/report"
            className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-navy-900 text-white text-sm font-bold"
          >
            <PlusCircle className="w-4 h-4" />
            Report a Found Item
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myReportItems.map(({ publicView, pin }) => {
            const isPinVisible = Boolean(revealedPins[publicView.id]);
            return (
              <article
                key={publicView.id}
                className="bg-white rounded-2xl border border-slatebrand-200 p-4 sm:p-5 shadow-card flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-36 h-36 sm:h-32 rounded-xl overflow-hidden bg-slatebrand-100 border border-slatebrand-200 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={publicView.image_url}
                    alt={publicView.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-navy-800 bg-slatebrand-100 px-2.5 py-1 rounded-lg">
                        Report ID: {publicView.id}
                      </span>
                      <StatusBadge status={publicView.status} />
                    </div>

                    <h2 className="text-base sm:text-lg font-extrabold text-navy-950 mt-2">
                      {publicView.title}
                    </h2>

                    <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slatebrand-700">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-navy-700 shrink-0" />
                        <span className="font-semibold">
                          {publicView.location} ({publicView.room})
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{publicView.security_desk}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slatebrand-500 shrink-0" />
                        <span>{formatLpuDateTime(publicView.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slatebrand-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slatebrand-600">
                        Private Custody PIN:
                      </span>
                      <span className="font-mono text-sm font-extrabold text-navy-950 bg-slatebrand-100 px-2.5 py-1 rounded-lg">
                        {isPinVisible ? pin : "••••"}
                      </span>
                      <button
                        type="button"
                        onClick={() => togglePin(publicView.id)}
                        className="min-h-[34px] px-2.5 rounded-lg border border-slatebrand-200 text-xs font-semibold text-navy-800 hover:bg-slatebrand-50 inline-flex items-center gap-1"
                      >
                        {isPinVisible ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Show PIN
                          </>
                        )}
                      </button>
                    </div>

                    <Link
                      href={`/items/${publicView.id}`}
                      className="min-h-[40px] px-4 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <span>Open Item Record</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
