"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PlusCircle, RotateCcw, SearchX, MapPin } from "lucide-react";
import { useCampus } from "@/lib/CampusContext";
import {
  CAMPUS_IDENTITY,
  ItemCategory,
  LpuLocation,
} from "@/lib/lpu-constants";
import { SummaryStats } from "@/components/dashboard/SummaryStats";
import { SearchFilterBar } from "@/components/dashboard/SearchFilterBar";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { FutureImprovementsBanner } from "@/components/roadmap/FutureImprovementsBanner";
import { useToast } from "@/components/layout/ToastProvider";

export default function CampusFeedPage() {
  const {
    publicItems,
    selectedMapLocation,
    setSelectedMapLocation,
    searchIdByRegNo,
    resetDemoData,
  } = useCampus();
  const { showToast } = useToast();

  const [query, setQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<LpuLocation | "All">(
    selectedMapLocation
  );
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | "All">(
    "All"
  );
  const [onlyAtSecurity, setOnlyAtSecurity] = useState(false);

  useEffect(() => {
    setLocationFilter(selectedMapLocation);
  }, [selectedMapLocation]);

  const handleLocationChange = (loc: LpuLocation | "All") => {
    setLocationFilter(loc);
    setSelectedMapLocation(loc);
  };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cleanedDigits = q.replace(/\D/g, "");
    const regMatch =
      cleanedDigits.length === 8 ? searchIdByRegNo(cleanedDigits) : null;

    return publicItems.filter((item) => {
      if (locationFilter !== "All" && item.location !== locationFilter) {
        return false;
      }
      if (categoryFilter !== "All" && item.category !== categoryFilter) {
        return false;
      }
      if (
        onlyAtSecurity &&
        !(
          item.deposit_status === "in_custody" &&
          item.status !== "Collected" &&
          item.status !== "Closed"
        )
      ) {
        return false;
      }
      if (!q) return true;

      if (regMatch && item.id === regMatch.id) {
        return true;
      }

      const haystack = [
        item.id,
        item.title,
        item.category,
        item.location,
        item.room,
        item.security_desk,
        item.description,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [
    publicItems,
    query,
    locationFilter,
    categoryFilter,
    onlyAtSecurity,
    searchIdByRegNo,
  ]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Compact Hero / Campus Identity Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white p-4 sm:p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-sky-200">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {CAMPUS_IDENTITY.university} • {CAMPUS_IDENTITY.cityStateCountry}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Live LPU Campus Lost & Found Feed
            </h1>
            <p className="text-xs sm:text-sm text-sky-100/90 max-w-2xl">
              Exclusive to LPU&apos;s {CAMPUS_IDENTITY.campusScale}. Search items held at verified LPU block security desks and complete double-blind ownership verification.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <Link
              href="/report"
              className="min-h-[50px] px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-navy-950 font-extrabold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-colors"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Report Found Item</span>
            </Link>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setQuery("");
                handleLocationChange("All");
                setCategoryFilter("All");
                setOnlyAtSecurity(false);
                showToast(
                  "Demo Data Restored",
                  "LPU sample lost & found records reset to initial prototype state.",
                  "info"
                );
              }}
              title="Reset LPU Demo Data"
              className="min-h-[44px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Dashboard Summary */}
      <SummaryStats items={publicItems} />

      {/* Search, Location, Security Toggle, Sticky Mobile Category Chips */}
      <SearchFilterBar
        query={query}
        onQueryChange={setQuery}
        selectedLocation={locationFilter}
        onLocationChange={handleLocationChange}
        selectedCategory={categoryFilter}
        onCategoryChange={setCategoryFilter}
        onlyAtSecurity={onlyAtSecurity}
        onOnlyAtSecurityChange={setOnlyAtSecurity}
      />

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm sm:text-base font-bold text-navy-900">
          Showing {filteredItems.length} item
          {filteredItems.length === 1 ? "" : "s"}
          {locationFilter !== "All" ? ` in ${locationFilter}` : " across LPU"}
        </h2>
        {(query ||
          locationFilter !== "All" ||
          categoryFilter !== "All" ||
          onlyAtSecurity) && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              handleLocationChange("All");
              setCategoryFilter("All");
              setOnlyAtSecurity(false);
            }}
            className="text-xs font-bold text-navy-700 hover:underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Item Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-slatebrand-200 bg-white p-10 text-center shadow-card">
          <SearchX className="w-10 h-10 text-slatebrand-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-navy-900">
            No matching items found at LPU
          </h3>
          <p className="text-xs sm:text-sm text-slatebrand-600 mt-1 max-w-md mx-auto">
            Try switching to &ldquo;All LPU Campus&rdquo;, disabling the security-only filter, or check{" "}
            <Link href="/fasttrack" className="text-navy-700 font-bold underline">
              Student ID FastTrack
            </Link>{" "}
            if you lost your ID card.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Clearly Marked Future Improvements */}
      <FutureImprovementsBanner />
    </div>
  );
}
