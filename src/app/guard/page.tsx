"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  KeyRound,
  PackageCheck,
  Clock,
  PlusCircle,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";
import { useCampus } from "@/lib/CampusContext";
import {
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  ItemCategory,
  ItemStatus,
  LPU_LOCATIONS,
  LPU_LOCATION_DETAILS,
  LPU_SECURITY_DESKS,
  LpuLocation,
  LpuSecurityDesk,
} from "@/lib/lpu-constants";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { useToast } from "@/components/layout/ToastProvider";

export default function GuardModePage() {
  const {
    guardItems,
    guardConfirmDeposit,
    guardUpdateStatus,
    guardVerifyPinAndHandover,
    createReport,
  } = useCampus();
  const { showToast } = useToast();

  // Prototype Guard Mode Access Gate (clearly labeled local prototype mode)
  const [guardUnlocked, setGuardUnlocked] = useState(false);
  const [selectedDesk, setSelectedDesk] = useState<LpuSecurityDesk | "All">("All");
  const [pinInputs, setPinInputs] = useState<Record<string, string>>({});
  const [showDemoPinHints, setShowDemoPinHints] = useState(false);
  const [showQuickIntake, setShowQuickIntake] = useState(false);

  // Quick Guard Intake Form (minimal typing for older Android devices)
  const [intakeTitle, setIntakeTitle] = useState("");
  const [intakeCategory, setIntakeCategory] =
    useState<ItemCategory>("Electronics");
  const [intakeLocation, setIntakeLocation] =
    useState<LpuLocation>("Block 34");
  const [intakeAnswer, setIntakeAnswer] = useState("black");

  const deskFiltered = useMemo(() => {
    if (selectedDesk === "All") return guardItems;
    return guardItems.filter(
      ({ custody }) => custody?.security_desk === selectedDesk
    );
  }, [guardItems, selectedDesk]);

  const depositedCount = deskFiltered.filter(
    ({ custody }) => custody?.deposit_status === "in_custody"
  ).length;
  const awaitingCount = deskFiltered.filter(
    ({ item }) =>
      item.status === "Available at Security" ||
      item.status === "Claim Requested" ||
      item.status === "Verification Successful"
  ).length;
  const handedOverCount = deskFiltered.filter(
    ({ item }) => item.status === "Collected"
  ).length;

  function handlePinChange(itemId: string, val: string) {
    setPinInputs((prev) => ({
      ...prev,
      [itemId]: val.replace(/\D/g, "").slice(0, 4),
    }));
  }

  function handleVerifyPin(itemId: string) {
    const entered = pinInputs[itemId] || "";
    if (entered.length !== 4) {
      showToast(
        "Enter 4-Digit Custody PIN",
        "Ask the claimant/finder for the 4-digit custody PIN to confirm physical handover.",
        "error"
      );
      return;
    }
    const res = guardVerifyPinAndHandover(itemId, entered);
    if (res.ok) {
      showToast("Handover Confirmed", res.message, "success");
      setPinInputs((prev) => ({ ...prev, [itemId]: "" }));
    } else {
      showToast("PIN Verification Failed", res.message, "error");
    }
  }

  function handleQuickIntake(e: React.FormEvent) {
    e.preventDefault();
    if (!intakeTitle.trim()) {
      showToast("Enter item name", "Item title is required.", "error");
      return;
    }
    const desk = LPU_LOCATION_DETAILS[intakeLocation].securityDesk;
    const res = createReport({
      title: intakeTitle.trim(),
      category: intakeCategory,
      location: intakeLocation,
      room: "Security Desk Intake",
      description: `Registered directly at ${desk} via Guard Mode.`,
      image_url: "/demo-items/calculator.svg",
      security_desk: desk,
      secret_question: "What is a unique identifying colour or mark on this item?",
      secret_answer: intakeAnswer.trim() || "black",
      deposit_confirmed_now: true,
    });
    setIntakeTitle("");
    setShowQuickIntake(false);
    showToast(
      `Registered ${res.reportId}`,
      `Item logged in custody at ${desk}. Custody PIN: ${res.pin}`,
      "success"
    );
  }

  if (!guardUnlocked) {
    return (
      <div className="max-w-xl mx-auto bg-navy-950 text-white rounded-2xl border-2 border-amber-400/70 p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-amber-400 text-navy-950 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <span className="inline-block rounded-md bg-amber-400/20 border border-amber-400/40 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Prototype Guard Access Mode
            </span>
            <h1 className="text-2xl font-extrabold mt-1.5">
              LPU Security Guard Portal
            </h1>
            <p className="text-sm text-slate-200 mt-1 leading-relaxed">
              High-contrast custody desk interface optimised for older Android devices (48px+ touch targets, minimal typing).
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-white/10 border border-white/15 p-4 text-xs sm:text-sm text-amber-100 leading-relaxed">
          <strong>Prototype Notice:</strong> This is a clearly labelled local demonstration mode for INT335 evaluation. It is{" "}
          <strong>not connected</strong> to live Lovely Professional University security servers or UMS/RFID hardware.
        </div>

        <button
          type="button"
          onClick={() => setGuardUnlocked(true)}
          className="w-full min-h-[54px] rounded-xl bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-navy-950 text-base font-extrabold flex items-center justify-center gap-2 shadow-md transition-colors"
        >
          <Lock className="w-5 h-5" />
          <span>Enter Guard Custody Portal (Demo Mode)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* High-Contrast Guard Header */}
      <section className="rounded-2xl bg-navy-950 text-white border-2 border-amber-400 p-4 sm:p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-amber-400 text-navy-950 px-2.5 py-1 text-xs font-extrabold uppercase">
                Guard Mode • Demo Access
              </span>
              <span className="text-xs text-slate-300 font-semibold">
                LPU Security Custody Portal
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold mt-1.5">
              LPU Security Desk Operations
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDemoPinHints((v) => !v)}
              className="min-h-[48px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-sm font-bold text-white flex items-center gap-2"
            >
              {showDemoPinHints ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              <span>{showDemoPinHints ? "Hide Demo PINs" : "Show Demo PINs"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQuickIntake((v) => !v)}
              className="min-h-[48px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-navy-950 text-sm font-extrabold flex items-center gap-2"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Register Found Item</span>
            </button>
          </div>
        </div>

        {/* Guard Desk Filter */}
        <div>
          <label
            htmlFor="guard-desk-select"
            className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5"
          >
            Active LPU Security Desk Filter
          </label>
          <select
            id="guard-desk-select"
            value={selectedDesk}
            onChange={(e) =>
              setSelectedDesk(e.target.value as LpuSecurityDesk | "All")
            }
            className="w-full sm:w-96 min-h-[48px] px-4 rounded-xl bg-white text-navy-950 text-base font-bold border-2 border-amber-400 focus:outline-none"
          >
            <option value="All">All LPU Security Desks</option>
            {LPU_SECURITY_DESKS.map((desk) => (
              <option key={desk} value={desk}>
                {desk}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Guard Dashboard Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white border-2 border-navy-900 p-4 flex items-center gap-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-navy-900 text-white flex items-center justify-center shrink-0">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-navy-950">
              {depositedCount}
            </p>
            <p className="text-sm font-bold text-navy-900">Items Deposited</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border-2 border-amber-500 p-4 flex items-center gap-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-amber-500 text-navy-950 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-navy-950">
              {awaitingCount}
            </p>
            <p className="text-sm font-bold text-navy-900">
              Awaiting Collection
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white border-2 border-emerald-600 p-4 flex items-center gap-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold text-navy-950">
              {handedOverCount}
            </p>
            <p className="text-sm font-bold text-navy-900">
              Handed Over (Collected)
            </p>
          </div>
        </div>
      </div>

      {/* Minimal-Typing Guard Quick Intake */}
      {showQuickIntake && (
        <form
          onSubmit={handleQuickIntake}
          className="bg-white rounded-2xl border-2 border-emerald-600 p-5 shadow-card space-y-4"
        >
          <h2 className="text-lg font-extrabold text-navy-950">
            Quick Desk Intake (Minimal Typing)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-navy-950 mb-1">
                Item Name *
              </label>
              <input
                type="text"
                required
                value={intakeTitle}
                onChange={(e) => setIntakeTitle(e.target.value)}
                placeholder="e.g. Black Umbrella"
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slatebrand-300 text-base text-navy-950"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-navy-950 mb-1">
                Category
              </label>
              <select
                value={intakeCategory}
                onChange={(e) =>
                  setIntakeCategory(e.target.value as ItemCategory)
                }
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slatebrand-300 text-base font-bold text-navy-950"
              >
                {ITEM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-navy-950 mb-1">
                LPU Block
              </label>
              <select
                value={intakeLocation}
                onChange={(e) =>
                  setIntakeLocation(e.target.value as LpuLocation)
                }
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slatebrand-300 text-base font-bold text-navy-950"
              >
                {LPU_LOCATIONS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-navy-950 mb-1">
                Secret Colour/Mark Keyword
              </label>
              <input
                type="text"
                value={intakeAnswer}
                onChange={(e) => setIntakeAnswer(e.target.value)}
                className="w-full min-h-[48px] px-4 rounded-xl border-2 border-slatebrand-300 text-base text-navy-950"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              className="min-h-[48px] px-6 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-base font-extrabold"
            >
              Confirm Deposit Now
            </button>
            <button
              type="button"
              onClick={() => setShowQuickIntake(false)}
              className="min-h-[48px] px-5 rounded-xl bg-slatebrand-200 text-navy-950 text-base font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* High-Contrast Custody Item List */}
      <div className="space-y-4">
        {deskFiltered.map(({ item, custody }) => {
          const isPending = item.status === "Pending Deposit";
          const isCollected = item.status === "Collected";

          return (
            <article
              key={item.id}
              className="bg-white rounded-2xl border-2 border-slatebrand-300 p-4 sm:p-5 shadow-card space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-extrabold bg-navy-900 text-white px-2.5 py-1 rounded-lg">
                      {item.id}
                    </span>
                    <StatusBadge status={item.status} />
                    {showDemoPinHints && (
                      <span className="font-mono text-xs font-extrabold bg-amber-100 text-amber-950 border border-amber-400 px-2.5 py-1 rounded-lg">
                        Demo PIN: {item.pin}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-extrabold text-navy-950">
                    {item.title}
                  </h2>
                  <p className="text-sm font-semibold text-slatebrand-700">
                    {item.location} • {custody?.security_desk ?? "LPU Desk"}
                  </p>
                </div>

                {/* Quick Status Selector (48px target) */}
                <div className="flex flex-col sm:items-end gap-1">
                  <label className="text-xs font-bold text-slatebrand-600">
                    Update Status
                  </label>
                  <select
                    value={item.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as ItemStatus;
                      guardUpdateStatus(item.id, nextStatus);
                      showToast(
                        "Status Updated",
                        `${item.id} set to "${nextStatus}".`,
                        "info"
                      );
                    }}
                    className="min-h-[48px] px-3.5 rounded-xl border-2 border-navy-800 bg-white text-sm font-bold text-navy-950"
                  >
                    {ITEM_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Guard Action Bar (Minimum 48px high-contrast buttons) */}
              <div className="pt-3 border-t border-slatebrand-200 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                {isPending && (
                  <button
                    type="button"
                    onClick={() => {
                      guardConfirmDeposit(item.id);
                      showToast(
                        "Custody Confirmed",
                        `${item.id} is now Available at Security.`,
                        "success"
                      );
                    }}
                    className="min-h-[50px] px-5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-base font-extrabold flex items-center justify-center gap-2"
                  >
                    <PackageCheck className="w-5 h-5 text-emerald-400" />
                    <span>Confirm Item Custody</span>
                  </button>
                )}

                {!isCollected ? (
                  <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative flex-1 sm:max-w-[220px]">
                      <KeyRound className="w-5 h-5 text-navy-800 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={pinInputs[item.id] ?? ""}
                        onChange={(e) => handlePinChange(item.id, e.target.value)}
                        placeholder="4-digit PIN"
                        aria-label={`Enter 4-digit custody PIN for ${item.title}`}
                        className="w-full min-h-[50px] pl-11 pr-3 rounded-xl border-2 border-navy-900 bg-slatebrand-50 text-lg font-mono font-extrabold tracking-widest text-navy-950 focus:outline-none focus:bg-white"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => handleVerifyPin(item.id)}
                      className="min-h-[50px] px-5 rounded-xl bg-emerald-700 hover:bg-emerald-600 active:bg-emerald-800 text-white text-base font-extrabold flex items-center justify-center gap-2 shadow-sm"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Verify PIN & Handover</span>
                    </button>
                  </div>
                ) : (
                  <div className="min-h-[48px] px-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-950 text-sm font-extrabold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span>
                      Physical handover completed & marked Collected
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
