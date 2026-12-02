"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Clock, Shield, ArrowRight, Tag } from "lucide-react";
import { PublicItemView } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";

export function formatLpuDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ItemCard({ item }: { item: PublicItemView }) {
  const isCollected = item.status === "Collected" || item.status === "Closed";

  return (
    <article className="group bg-white rounded-2xl border border-slatebrand-200 shadow-card hover:shadow-card-hover transition-all overflow-hidden flex flex-col">
      {/* Item Photograph */}
      <div className="relative h-44 sm:h-48 bg-slatebrand-100 overflow-hidden border-b border-slatebrand-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image_url}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-lg bg-navy-900/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            <Tag className="w-3 h-3 text-sky-300" />
            {item.category}
          </span>
          {item.is_demo && (
            <span className="inline-flex items-center rounded-lg bg-amber-400/95 px-2 py-1 text-[10px] font-extrabold text-navy-950 shadow-sm">
              DEMO
            </span>
          )}
        </div>
        <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
          <StatusBadge status={item.status} />
          {item.masked_student_id && (
            <span className="rounded-lg bg-white/95 border border-slatebrand-200 px-2 py-0.5 text-[11px] font-mono font-bold text-navy-900">
              ID: {item.masked_student_id}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-navy-900 leading-snug line-clamp-2">
              {item.title}
            </h3>
            <span className="text-[11px] font-mono font-semibold text-slatebrand-500 shrink-0">
              {item.id}
            </span>
          </div>

          <div className="mt-3 space-y-1.5 text-xs text-slatebrand-700">
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-navy-700 shrink-0" />
              <span className="font-semibold text-navy-900">{item.location}</span>
              <span className="text-slatebrand-500 truncate">• {item.room}</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">{item.security_desk}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slatebrand-500 shrink-0" />
              <span>{formatLpuDateTime(item.created_at)}</span>
            </div>
          </div>
        </div>

        {/* Claim CTA — PIN is NEVER exposed on public cards */}
        <Link
          href={`/items/${item.id}`}
          className={`mt-1 w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${
            isCollected
              ? "bg-slatebrand-100 text-slatebrand-700 hover:bg-slatebrand-200"
              : "bg-navy-900 text-white hover:bg-navy-800 active:bg-navy-950"
          }`}
        >
          <span>{isCollected ? "View Handover Record" : "Verify & Claim Item"}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
}
