"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, FileText, AlertCircle, MapPin } from "lucide-react";
import { CAMPUS_IDENTITY } from "@/lib/lpu-constants";
import { useCampus } from "@/lib/CampusContext";

export function GlobalHeader() {
  const { myReportIds } = useCampus();

  return (
    <header className="sticky top-0 z-40 bg-navy-900 text-white border-b border-navy-700/80 shadow-md">
      {/* Top LPU Identity Strip */}
      <div className="bg-navy-950/90 border-b border-navy-800/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-semibold text-sky-100 truncate">
              {CAMPUS_IDENTITY.university} • {CAMPUS_IDENTITY.cityStateCountry}
            </span>
            <span className="hidden md:inline-block text-slate-400">
              ({CAMPUS_IDENTITY.campusScale})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-200">
              DEMO DATA
            </span>
            <span className="hidden sm:inline text-slate-400">
              {CAMPUS_IDENTITY.projectCourse}
            </span>
          </div>
        </div>
      </div>

      {/* Main Compact Header */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg"
        >
          <div className="w-10 h-10 rounded-xl bg-navy-700 border border-sky-400/30 flex items-center justify-center shadow-inner group-hover:bg-navy-600 transition-colors shrink-0">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                {CAMPUS_IDENTITY.brand}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-sky-200/90 font-medium truncate">
              LPU {CAMPUS_IDENTITY.campusScale}
            </p>
          </div>
        </Link>

        {/* Action Buttons: My Reports + Lost ID Emergency */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/my-reports"
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[42px] px-3 sm:px-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-600 text-xs sm:text-sm font-semibold text-white transition-colors"
          >
            <FileText className="w-4 h-4 text-sky-300" />
            <span className="hidden xs:inline sm:inline">My Reports</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-sky-500/25 text-sky-200 text-xs font-bold">
              {myReportIds.length}
            </span>
          </Link>

          <Link
            href="/fasttrack"
            className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[42px] px-3 sm:px-4 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-red-950/40 transition-colors"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Lost ID</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
