"use client";

import React from "react";
import { Sparkles, Clock } from "lucide-react";
import { FUTURE_ROADMAP_ITEMS } from "@/lib/lpu-constants";

export function FutureImprovementsBanner() {
  return (
    <section
      aria-labelledby="future-roadmap-heading"
      className="mt-10 rounded-2xl border border-slatebrand-200 bg-white p-5 sm:p-6 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-navy-900/5 border border-navy-900/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-navy-700" />
          </div>
          <div>
            <h2
              id="future-roadmap-heading"
              className="text-base sm:text-lg font-bold text-navy-900"
            >
              Planned Future Integrations (Post-Prototype Roadmap)
            </h2>
            <p className="text-xs text-slatebrand-600">
              Documented INT335 Design Thinking Phase 2 enhancements — currently{" "}
              <span className="font-semibold text-navy-800">not active</span> in this local demonstration build.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slatebrand-100 border border-slatebrand-200 px-3 py-1 text-xs font-semibold text-slatebrand-700">
          <Clock className="w-3.5 h-3.5" />
          Roadmap Only
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {FUTURE_ROADMAP_ITEMS.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-slatebrand-200/80 bg-slatebrand-50/70 p-3.5 flex flex-col justify-between gap-2"
          >
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-navy-700 bg-white border border-slatebrand-200 rounded-md px-2 py-0.5 mb-1.5">
                {item.tag}
              </span>
              <h3 className="text-sm font-bold text-navy-900">{item.title}</h3>
              <p className="text-xs text-slatebrand-600 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
