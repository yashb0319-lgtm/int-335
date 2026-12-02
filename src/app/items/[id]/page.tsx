"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Shield,
  Clock,
  Tag,
  EyeOff,
} from "lucide-react";
import { useCampus } from "@/lib/CampusContext";
import { LPU_LOCATION_DETAILS } from "@/lib/lpu-constants";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { formatLpuDateTime } from "@/components/dashboard/ItemCard";
import { VerificationPanel } from "@/components/items/VerificationPanel";

export default function ItemDetailPage() {
  const params = useParams<{ id: string }>();
  const { publicItems } = useCampus();
  const item = publicItems.find((i) => i.id === params.id);

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slatebrand-200 p-8 text-center shadow-card space-y-4">
        <h1 className="text-xl font-extrabold text-navy-900">
          LPU Item Record Not Found
        </h1>
        <p className="text-sm text-slatebrand-600">
          The requested item ID could not be located in the current LPU demonstration store.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-navy-900 text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campus Feed
        </Link>
      </div>
    );
  }

  const locationMeta = LPU_LOCATION_DETAILS[item.location];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-xl bg-white border border-slatebrand-200 text-xs sm:text-sm font-bold text-navy-900 hover:bg-slatebrand-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campus Feed</span>
        </Link>
        <span className="text-xs font-mono font-bold text-slatebrand-600 bg-white border border-slatebrand-200 rounded-lg px-2.5 py-1">
          Report ID: {item.id}
        </span>
      </div>

      {/* Item Details Card */}
      <div className="bg-white rounded-2xl border border-slatebrand-200 shadow-card overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-5 bg-slatebrand-100 border-b md:border-b-0 md:border-r border-slatebrand-200 relative min-h-[240px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-full max-h-[360px] object-cover"
          />
          {item.is_demo && (
            <span className="absolute top-3 left-3 rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-navy-950 shadow-sm">
              LPU DEMO ITEM
            </span>
          )}
        </div>

        <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={item.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-navy-900/5 border border-navy-900/10 px-2.5 py-0.5 text-xs font-bold text-navy-900">
                <Tag className="w-3 h-3" />
                {item.category}
              </span>
              {item.masked_student_id && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-xs font-mono font-bold text-red-900">
                  Masked ID: {item.masked_student_id}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950 leading-snug">
              {item.title}
            </h1>

            <p className="text-sm text-slatebrand-700 leading-relaxed">
              {item.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slatebrand-100 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slatebrand-500">Found Location (LPU)</p>
                <p className="font-bold text-navy-900">
                  {item.location} — {item.room}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slatebrand-500">LPU Security Desk</p>
                <p className="font-bold text-navy-900">{item.security_desk}</p>
                <p className="text-[11px] text-slatebrand-500">
                  {locationMeta.deskHours}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-slatebrand-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slatebrand-500">Reported Date & Time</p>
                <p className="font-bold text-navy-900">
                  {formatLpuDateTime(item.created_at)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <EyeOff className="w-4 h-4 text-slatebrand-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-slatebrand-500">Privacy & Custody</p>
                <p className="font-semibold text-navy-900">
                  Custody PIN & personal info hidden
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Double-Blind Verification */}
      <VerificationPanel item={item} />
    </div>
  );
}
