"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Search,
  AlertCircle,
  ShieldCheck,
  MapPin,
  Lock,
  ArrowRight,
} from "lucide-react";
import { useCampus } from "@/lib/CampusContext";
import {
  CAMPUS_IDENTITY,
  MAX_VERIFICATION_ATTEMPTS,
  maskRegistrationNumber,
} from "@/lib/lpu-constants";
import { PublicItemView } from "@/lib/types";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { VerificationPanel } from "@/components/items/VerificationPanel";
import { useToast } from "@/components/layout/ToastProvider";

const DEMO_REG_SAMPLES = [
  { regNo: "12214567", hint: "Block 29 Demo ID" },
  { regNo: "12309876", hint: "Central Security Demo ID" },
];

export default function StudentIdFastTrackPage() {
  const { searchIdByRegNo, publicItems, getClaimForItem } = useCampus();
  const { showToast } = useToast();

  const [regInput, setRegInput] = useState("");
  const [searchedReg, setSearchedReg] = useState<string | null>(null);
  const [matchedItemId, setMatchedItemId] = useState<string | null>(null);

  const matchedItem: PublicItemView | null = matchedItemId
    ? publicItems.find((i) => i.id === matchedItemId) ?? null
    : null;

  const activeClaim = matchedItem ? getClaimForItem(matchedItem.id) : null;
  const attemptsUsed = activeClaim?.attempts ?? 0;

  function runSearch(targetReg: string) {
    const cleaned = targetReg.replace(/\D/g, "");
    if (cleaned.length !== 8) {
      showToast(
        "8-Digit LPU Registration Number Required",
        "Please enter your exact 8-digit LPU student registration number.",
        "error"
      );
      return;
    }

    setSearchedReg(cleaned);
    const found = searchIdByRegNo(cleaned);
    if (found) {
      setMatchedItemId(found.id);
      showToast(
        "Matching LPU ID Card Found!",
        `Held at ${found.security_desk}. Complete ownership verification below.`,
        "success"
      );
    } else {
      setMatchedItemId(null);
      showToast(
        "No Matching ID Card Yet",
        "No active ID card report matches that registration number at this time.",
        "info"
      );
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(regInput);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Emergency Red FastTrack Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-red-700 via-red-600 to-navy-900 text-white p-5 sm:p-6 shadow-card">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider mb-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Emergency Student ID FastTrack</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Lost Your LPU Student ID Card?
            </h1>
            <p className="text-xs sm:text-sm text-red-50/90 mt-1 leading-relaxed">
              Exclusively for {CAMPUS_IDENTITY.university} students. Search using your 8-digit registration number. Full numbers and personal details are never displayed publicly.
            </p>
          </div>
        </div>
      </section>

      {/* Search Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slatebrand-200 p-5 sm:p-6 shadow-card space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="fasttrack-reg"
            className="text-sm font-extrabold text-navy-950"
          >
            Enter 8-Digit LPU Student Registration Number
          </label>
          <span className="text-xs font-bold text-slatebrand-600 bg-slatebrand-100 px-2.5 py-1 rounded-lg">
            Max {MAX_VERIFICATION_ATTEMPTS} verification attempts
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="fasttrack-reg"
            type="text"
            inputMode="numeric"
            maxLength={8}
            value={regInput}
            onChange={(e) => setRegInput(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 12214567"
            className="flex-1 min-h-[50px] px-4 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-base font-mono font-bold tracking-widest text-navy-950 focus:outline-none focus:ring-2 focus:ring-red-600 focus:bg-white"
          />
          <button
            type="submit"
            className="min-h-[50px] px-6 rounded-xl bg-red-600 hover:bg-red-500 active:bg-red-700 text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Search ID Records</span>
          </button>
        </div>

        {/* Fictional Demo Registration Helpers */}
        <div className="pt-2 border-t border-slatebrand-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slatebrand-600">
            Fictional Demo Reg. Numbers:
          </span>
          {DEMO_REG_SAMPLES.map((sample) => (
            <button
              key={sample.regNo}
              type="button"
              onClick={() => {
                setRegInput(sample.regNo);
                runSearch(sample.regNo);
              }}
              className="min-h-[34px] px-3 rounded-lg bg-slatebrand-100 hover:bg-slatebrand-200 text-navy-900 font-mono font-bold transition-colors"
            >
              {sample.regNo} ({sample.hint})
            </button>
          ))}
        </div>
      </form>

      {/* Search Result */}
      {searchedReg && !matchedItem && (
        <div className="bg-white rounded-2xl border border-slatebrand-200 p-6 text-center shadow-card space-y-3">
          <p className="text-sm font-bold text-navy-900">
            No deposited ID card found for masked ID{" "}
            <span className="font-mono">{maskRegistrationNumber(searchedReg)}</span>
          </p>
          <p className="text-xs text-slatebrand-600 max-w-md mx-auto">
            Check back soon or visit the LPU Central Security Office (24/7). You can also browse all recent items on the Campus Feed.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-700 underline"
          >
            Browse Campus Feed <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {matchedItem && searchedReg && (
        <div className="space-y-4">
          {/* Matched Masked ID Card Summary */}
          <div className="bg-white rounded-2xl border border-emerald-300 p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <h2 className="text-base sm:text-lg font-extrabold text-navy-950">
                  Matching LPU ID Card Located
                </h2>
              </div>
              <StatusBadge status={matchedItem.status} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-slatebrand-50 border border-slatebrand-200 p-4 text-xs sm:text-sm">
              <div>
                <p className="text-xs text-slatebrand-500">
                  Masked Registration No.
                </p>
                <p className="font-mono text-base font-extrabold text-navy-950">
                  {maskRegistrationNumber(searchedReg)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slatebrand-500">LPU Location</p>
                <p className="font-bold text-navy-900 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-navy-700" />
                  {matchedItem.location}
                </p>
              </div>
              <div>
                <p className="text-xs text-slatebrand-500">
                  Security Attempt Counter
                </p>
                <p className="font-bold text-navy-900 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-navy-700" />
                  {attemptsUsed} / {MAX_VERIFICATION_ATTEMPTS} Used
                </p>
              </div>
            </div>
          </div>

          {/* Double-Blind Verification & Collection Instructions */}
          <VerificationPanel item={matchedItem} />
        </div>
      )}
    </div>
  );
}
