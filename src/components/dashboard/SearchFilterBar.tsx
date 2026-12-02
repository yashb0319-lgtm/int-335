"use client";

import React from "react";
import { Search, MapPin, ShieldCheck, X } from "lucide-react";
import {
  ITEM_CATEGORIES,
  ItemCategory,
  LPU_LOCATIONS,
  LpuLocation,
} from "@/lib/lpu-constants";

interface SearchFilterBarProps {
  query: string;
  onQueryChange: (val: string) => void;
  selectedLocation: LpuLocation | "All";
  onLocationChange: (loc: LpuLocation | "All") => void;
  selectedCategory: ItemCategory | "All";
  onCategoryChange: (cat: ItemCategory | "All") => void;
  onlyAtSecurity: boolean;
  onOnlyAtSecurityChange: (val: boolean) => void;
}

export function SearchFilterBar({
  query,
  onQueryChange,
  selectedLocation,
  onLocationChange,
  selectedCategory,
  onCategoryChange,
  onlyAtSecurity,
  onOnlyAtSecurityChange,
}: SearchFilterBarProps) {
  return (
    <div className="space-y-3">
      {/* Search + Location Select + Security Toggle */}
      <div className="bg-white rounded-2xl border border-slatebrand-200 p-3 sm:p-4 shadow-card space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          {/* Search Input */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slatebrand-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search item, category, LPU block, security desk, or 8-digit reg no..."
              aria-label="Search LPU lost and found items"
              className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 placeholder:text-slatebrand-500 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slatebrand-500 hover:text-navy-900"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Strict LPU Location Filter */}
          <div className="md:col-span-3 relative">
            <MapPin className="w-4 h-4 text-navy-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedLocation}
              onChange={(e) =>
                onLocationChange(e.target.value as LpuLocation | "All")
              }
              aria-label="Filter by LPU Campus Location"
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm font-medium text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
            >
              <option value="All">All LPU Campus</option>
              {LPU_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Available at Security Toggle */}
          <div className="md:col-span-3 flex items-center">
            <button
              type="button"
              role="switch"
              aria-checked={onlyAtSecurity}
              onClick={() => onOnlyAtSecurityChange(!onlyAtSecurity)}
              className={`w-full min-h-[44px] px-3.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all ${
                onlyAtSecurity
                  ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                  : "bg-slatebrand-50/60 border-slatebrand-200 text-slatebrand-700 hover:bg-slatebrand-100"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 ${
                    onlyAtSecurity ? "text-emerald-600" : "text-slatebrand-500"
                  }`}
                />
                <span className="truncate">Available at Security</span>
              </span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  onlyAtSecurity ? "bg-emerald-600 justify-end" : "bg-slate-300 justify-start"
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Category Quick-Chips on Mobile (Prototype Testing Improvement) */}
      <div className="sticky top-[92px] md:static z-20 -mx-3 px-3 py-2 md:mx-0 md:px-0 md:py-0 bg-slatebrand-50/95 md:bg-transparent backdrop-blur-md border-y border-slatebrand-200/80 md:border-none">
        <div
          role="tablist"
          aria-label="Category Filters"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          <button
            type="button"
            onClick={() => onCategoryChange("All")}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all shrink-0 ${
              selectedCategory === "All"
                ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                : "bg-white text-slatebrand-700 border-slatebrand-200 hover:border-navy-600"
            }`}
          >
            All Categories
          </button>
          {ITEM_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all shrink-0 ${
                selectedCategory === cat
                  ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                  : "bg-white text-slatebrand-700 border-slatebrand-200 hover:border-navy-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
