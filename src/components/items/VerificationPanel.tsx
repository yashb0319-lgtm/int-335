"use client";

import React, { useState } from "react";
import {
  Lock,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  Clock,
  HelpCircle,
} from "lucide-react";
import {
  LPU_LOCATION_DETAILS,
  MAX_VERIFICATION_ATTEMPTS,
} from "@/lib/lpu-constants";
import { PublicItemView, VerificationAttemptResult } from "@/lib/types";
import { useCampus } from "@/lib/CampusContext";
import { useToast } from "@/components/layout/ToastProvider";

interface VerificationPanelProps {
  item: PublicItemView;
  compact?: boolean;
}

export function VerificationPanel({
  item,
  compact = false,
}: VerificationPanelProps) {
  const { submitVerification, getClaimForItem } = useCampus();
  const { showToast } = useToast();

  const existingClaim = getClaimForItem(item.id);
  const [regNo, setRegNo] = useState("");
  const [answer, setAnswer] = useState("");
  const [lastResult, setLastResult] =
    useState<VerificationAttemptResult | null>(null);

  const attemptsUsed = lastResult
    ? lastResult.attemptsUsed
    : existingClaim?.attempts ?? 0;
  const attemptsRemaining = Math.max(
    0,
    MAX_VERIFICATION_ATTEMPTS - attemptsUsed
  );
  const isVerified =
    item.status === "Verification Successful" ||
    item.status === "Collected" ||
    existingClaim?.verification_status === "verified" ||
    Boolean(lastResult?.success);
  const isLocked =
    !isVerified &&
    (existingClaim?.verification_status === "locked" ||
      attemptsRemaining === 0);

  const deskMeta = LPU_LOCATION_DETAILS[item.location];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!answer.trim()) {
      showToast(
        "Verification answer required",
        "Please enter your answer to the finder's secret verification question.",
        "error"
      );
      return;
    }

    const cleanedReg = regNo.replace(/\D/g, "");
    if (cleanedReg && cleanedReg.length !== 8) {
      showToast(
        "Check LPU Registration Number",
        "If provided, LPU registration number must be 8 digits (e.g., 12214567).",
        "error"
      );
      return;
    }

    const result = submitVerification(
      item.id,
      cleanedReg || "LPU-STUDENT",
      answer
    );
    setLastResult(result);

    if (result.success) {
      showToast(
        "Ownership Verified!",
        `Collection instructions unlocked for ${item.security_desk}.`,
        "success"
      );
      setAnswer("");
    } else {
      showToast(
        result.locked ? "Verification Locked" : "Answer Did Not Match",
        result.message,
        "error"
      );
    }
  }

  return (
    <div
      className={`rounded-2xl border border-slatebrand-200 bg-white shadow-card ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slatebrand-100">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-navy-900 text-white flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-navy-900">
              Double-Blind Ownership Verification
            </h2>
            <p className="text-xs text-slatebrand-600">
              Answer the finder&apos;s hidden detail check — never revealed publicly.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
            isVerified
              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
              : isLocked
              ? "bg-red-50 text-red-800 border-red-300"
              : "bg-slatebrand-100 text-navy-900 border-slatebrand-200"
          }`}
        >
          Attempts: {attemptsUsed}/{MAX_VERIFICATION_ATTEMPTS}
        </span>
      </div>

      {/* Already Collected Notice */}
      {item.status === "Collected" ? (
        <div className="mt-4 rounded-xl bg-slatebrand-100 border border-slatebrand-200 p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-navy-900">
              Item Physically Handed Over & Collected
            </p>
            <p className="text-xs text-slatebrand-700 mt-1">
              This item was verified via custody PIN at {item.security_desk} and marked Collected.
            </p>
          </div>
        </div>
      ) : isVerified ? (
        /* Verified -> Collection Instructions */
        <div className="mt-4 space-y-4">
          <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-4 flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-emerald-950">
                Ownership Verified — Ready for LPU Desk Collection
              </h3>
              <p className="text-xs sm:text-sm text-emerald-900 mt-1">
                Your answer matched the finder&apos;s verification record. No private finder phone numbers or personal details are exposed.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-navy-200 bg-slatebrand-50 p-4 space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-navy-800">
              Collection Instructions (LPU Campus Only)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slatebrand-600 text-xs">Security Desk</p>
                  <p className="font-bold text-navy-900">{item.security_desk}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slatebrand-600 text-xs">LPU Campus Location</p>
                  <p className="font-bold text-navy-900">
                    {item.location} ({deskMeta.zoneLabel})
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slatebrand-600 text-xs">Desk Timings</p>
                  <p className="font-bold text-navy-900">{deskMeta.deskHours}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-navy-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slatebrand-600 text-xs">Item Reference ID</p>
                  <p className="font-mono font-bold text-navy-900">{item.id}</p>
                </div>
              </div>
            </div>
            <p className="text-xs text-slatebrand-700 bg-white rounded-lg border border-slatebrand-200 p-3 leading-relaxed">
              <strong>At the desk:</strong> Present your valid LPU Student ID card and quote reference{" "}
              <span className="font-mono font-bold text-navy-900">{item.id}</span>. The security guard will complete physical handover using Guard Mode and the 4-digit custody PIN.
            </p>
          </div>
        </div>
      ) : isLocked ? (
        /* Locked after 3 Attempts */
        <div className="mt-4 rounded-xl bg-red-50 border border-red-300 p-4 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-extrabold text-red-950">
              Verification Locked (3 of 3 Attempts Used)
            </h3>
            <p className="text-xs sm:text-sm text-red-900 mt-1 leading-relaxed">
              For theft prevention, online verification is locked after 3 failed attempts. Please visit{" "}
              <strong>{item.security_desk}</strong> in person with your physical LPU Student ID for guard-assisted verification.
            </p>
          </div>
        </div>
      ) : (
        /* Verification Form */
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="rounded-xl bg-navy-900/5 border border-navy-900/15 p-3.5 sm:p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-navy-800 mb-1.5">
              <HelpCircle className="w-4 h-4 text-navy-700" />
              <span>Secret Verification Question</span>
            </div>
            <p className="text-sm sm:text-base font-bold text-navy-950">
              {item.secret_question}
            </p>
          </div>

          {lastResult && !lastResult.success && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm text-red-900 font-medium flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{lastResult.message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`reg-${item.id}`}
                className="block text-xs font-bold text-navy-900 mb-1.5"
              >
                LPU Registration No. (8 digits, optional)
              </label>
              <input
                id={`reg-${item.id}`}
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={regNo}
                onChange={(e) => setRegNo(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 12214567"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm font-mono text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor={`answer-${item.id}`}
                className="block text-xs font-bold text-navy-900 mb-1.5"
              >
                Your Verification Answer <span className="text-red-600">*</span>
              </label>
              <input
                id={`answer-${item.id}`}
                type="text"
                required
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Enter exact detail only owner knows"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slatebrand-600">
              {attemptsRemaining} verification attempt
              {attemptsRemaining === 1 ? "" : "s"} remaining • Case-insensitive comparison
            </p>
            <button
              type="submit"
              className="min-h-[48px] px-6 rounded-xl bg-navy-900 hover:bg-navy-800 active:bg-navy-950 text-white text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verify & Claim</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
