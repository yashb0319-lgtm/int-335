"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Shield,
  Clock,
  Filter,
  Info,
  ArrowRight,
  Compass,
} from "lucide-react";
import {
  CAMPUS_IDENTITY,
  LPU_LOCATIONS,
  LPU_LOCATION_DETAILS,
  LpuLocation,
} from "@/lib/lpu-constants";
import { useCampus } from "@/lib/CampusContext";
import { ItemCard } from "@/components/dashboard/ItemCard";

export default function InteractiveLpuMapPage() {
  const router = useRouter();
  const { publicItems, setSelectedMapLocation } = useCampus();
  const [activeLoc, setActiveLoc] = useState<LpuLocation>("Central Library");

  const activeCountsByLocation = useMemo(() => {
    const counts: Record<LpuLocation, number> = {
      "Block 26": 0,
      "Block 29": 0,
      "Block 34": 0,
      "Block 38": 0,
      "Central Library": 0,
      "Central Security Office": 0,
      "Mess Hall 1": 0,
      "Mess Hall 2 (North)": 0,
    };
    for (const item of publicItems) {
      if (item.status !== "Collected" && item.status !== "Closed") {
        counts[item.location] += 1;
      }
    }
    return counts;
  }, [publicItems]);

  const selectedItems = useMemo(
    () =>
      publicItems.filter(
        (item) =>
          item.location === activeLoc &&
          item.status !== "Collected" &&
          item.status !== "Closed"
      ),
    [publicItems, activeLoc]
  );

  const locMeta = LPU_LOCATION_DETAILS[activeLoc];

  function handleFilterDashboard() {
    setSelectedMapLocation(activeLoc);
    router.push("/");
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slatebrand-200 p-4 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-700">
            <Compass className="w-4 h-4" />
            <span>LPU-Only Campus Schematic</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950 mt-1">
            Interactive LPU Campus Map
          </h1>
          <p className="text-xs sm:text-sm text-slatebrand-600 mt-0.5">
            {CAMPUS_IDENTITY.university} • {CAMPUS_IDENTITY.cityStateCountry} ({CAMPUS_IDENTITY.campusScale})
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-900">
          <Info className="w-4 h-4 shrink-0 text-amber-700" />
          <span>Illustrative LPU schematic — not GPS-calibrated</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Illustrative LPU Campus Map Canvas */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slatebrand-200 p-3 sm:p-5 shadow-card">
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-2xl bg-gradient-to-br from-slatebrand-100 via-sky-50 to-emerald-50/70 border border-slatebrand-200 overflow-hidden select-none">
            {/* Illustrative Campus Pathways & Zones (Strictly LPU) */}
            <svg
              viewBox="0 0 800 550"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Campus boundary */}
              <rect
                x="24"
                y="24"
                width="752"
                height="502"
                rx="28"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="8 6"
              />
              {/* Main LPU Spine Road */}
              <path
                d="M 80 350 Q 260 320 400 280 T 700 210"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <path
                d="M 80 350 Q 260 320 400 280 T 700 210"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="10 10"
              />
              {/* Cross Campus Avenue */}
              <path
                d="M 220 120 Q 380 260 440 430"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <path
                d="M 520 120 Q 540 270 610 420"
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {/* Zone labels */}
              <text
                x="44"
                y="54"
                fontSize="13"
                fontWeight="bold"
                fill="#1E4072"
              >
                LOVELY PROFESSIONAL UNIVERSITY • 600-ACRE CAMPUS (ILLUSTRATIVE)
              </text>
              <text x="115" y="105" fontSize="11" fill="#64748B" fontWeight="600">
                ACADEMIC BLOCKS ZONE
              </text>
              <text x="415" y="485" fontSize="11" fill="#64748B" fontWeight="600">
                DINING & RESIDENTIAL ZONE
              </text>
            </svg>

            {/* Clickable Documented LPU Location Pins */}
            {LPU_LOCATIONS.map((loc) => {
              const meta = LPU_LOCATION_DETAILS[loc];
              const count = activeCountsByLocation[loc];
              const isSelected = activeLoc === loc;

              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setActiveLoc(loc)}
                  style={{ left: `${meta.mapX}%`, top: `${meta.mapY}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none z-10 transition-transform ${
                    isSelected ? "scale-110 z-20" : "hover:scale-105"
                  }`}
                  aria-label={`Select ${loc} (${count} available items)`}
                >
                  <div
                    className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 border shadow-md transition-colors ${
                      isSelected
                        ? "bg-navy-900 text-white border-sky-300 ring-4 ring-navy-900/20"
                        : "bg-white text-navy-950 border-slatebrand-300 hover:border-navy-700"
                    }`}
                  >
                    <MapPin
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? "text-emerald-400" : "text-navy-700"
                      }`}
                    />
                    <span className="text-[11px] sm:text-xs font-bold whitespace-nowrap">
                      {loc}
                    </span>
                    <span
                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full text-[10px] font-extrabold ${
                        count > 0
                          ? isSelected
                            ? "bg-emerald-400 text-navy-950"
                            : "bg-emerald-600 text-white"
                          : "bg-slatebrand-200 text-slatebrand-700"
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quick Location Chips for Accessible Tap Selection */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {LPU_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setActiveLoc(loc)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-bold border transition-colors ${
                  activeLoc === loc
                    ? "bg-navy-900 text-white border-navy-900"
                    : "bg-slatebrand-50 text-slatebrand-700 border-slatebrand-200 hover:border-navy-500"
                }`}
              >
                {loc} ({activeCountsByLocation[loc]})
              </button>
            ))}
          </div>
        </div>

        {/* Selected Location Security Desk Details */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slatebrand-200 p-5 shadow-card space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-navy-700">
                  {locMeta.zoneLabel}
                </span>
                <h2 className="text-xl font-extrabold text-navy-950 mt-0.5">
                  {locMeta.label}
                </h2>
              </div>
              <span className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-extrabold text-emerald-800">
                {selectedItems.length} Active Item
                {selectedItems.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="rounded-xl bg-slatebrand-50 border border-slatebrand-200 p-4 space-y-2.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slatebrand-600">
                    Assigned Security Desk
                  </p>
                  <p className="font-bold text-navy-900">
                    {locMeta.securityDesk}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-slatebrand-600">Desk Hours</p>
                  <p className="font-semibold text-navy-900">
                    {locMeta.deskHours}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-slatebrand-600 mb-1.5">
                Documented Spots inside {locMeta.label}:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {locMeta.nearbyLandmarks.map((spot) => (
                  <span
                    key={spot}
                    className="rounded-lg bg-slatebrand-100 px-2.5 py-1 text-xs font-semibold text-navy-900"
                  >
                    {spot}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleFilterDashboard}
              className="w-full min-h-[48px] rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <Filter className="w-4 h-4" />
              <span>Filter Campus Feed by {locMeta.label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Items Available at Selected LPU Location */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-extrabold text-navy-950">
            Items Currently Available at {activeLoc} ({selectedItems.length})
          </h2>
          <Link
            href="/report"
            className="text-xs font-bold text-navy-700 hover:underline"
          >
            + Report item at {activeLoc}
          </Link>
        </div>

        {selectedItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slatebrand-200 p-8 text-center shadow-card">
            <p className="text-sm font-bold text-navy-900">
              No active lost items currently logged at {activeLoc}.
            </p>
            <p className="text-xs text-slatebrand-600 mt-1">
              Select another LPU block pin on the map or check the full Campus Feed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
