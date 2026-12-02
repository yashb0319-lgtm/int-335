"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Upload,
  Trash2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Shield,
  Lock,
  Sparkles,
  FileText,
} from "lucide-react";
import {
  ITEM_CATEGORIES,
  ItemCategory,
  LPU_LOCATIONS,
  LPU_LOCATION_DETAILS,
  LPU_SECURITY_DESKS,
  LpuLocation,
  LpuSecurityDesk,
  SUGGESTED_VERIFICATION_QUESTIONS,
} from "@/lib/lpu-constants";
import { useCampus } from "@/lib/CampusContext";
import { useToast } from "@/components/layout/ToastProvider";

const SAMPLE_PRESET_PHOTOS = [
  { label: "Calculator", src: "/demo-items/calculator.svg" },
  { label: "ID Card", src: "/demo-items/student-id.svg" },
  { label: "Wallet", src: "/demo-items/wallet.svg" },
  { label: "Earbuds", src: "/demo-items/earbuds.svg" },
  { label: "Bottle", src: "/demo-items/water-bottle.svg" },
  { label: "Charger", src: "/demo-items/laptop-charger.svg" },
];

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Could not read image"));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to load file"));
    reader.readAsDataURL(file);
  });
}

export default function ReportFoundPage() {
  const { createReport } = useCampus();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Photo
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imageName, setImageName] = useState<string>("");

  // Step 2: Item Info
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ItemCategory>("Electronics");
  const [description, setDescription] = useState("");
  const [extraDetails, setExtraDetails] = useState("");
  const [studentIdRegNo, setStudentIdRegNo] = useState("");

  // Step 3: LPU Campus Location
  const [location, setLocation] = useState<LpuLocation>("Block 34");
  const [nearestLandmark, setNearestLandmark] = useState<string>(
    LPU_LOCATION_DETAILS["Block 34"].nearbyLandmarks[0]
  );
  const [room, setRoom] = useState("");
  const [securityDesk, setSecurityDesk] = useState<LpuSecurityDesk>(
    LPU_LOCATION_DETAILS["Block 34"].securityDesk
  );

  // Step 4: Verification & Submission
  const [secretQuestion, setSecretQuestion] = useState<string>(
    SUGGESTED_VERIFICATION_QUESTIONS[0]
  );
  const [secretAnswer, setSecretAnswer] = useState("");
  const [finderRegNo, setFinderRegNo] = useState("");
  const [depositConfirmedNow, setDepositConfirmedNow] = useState(true);
  const [agreedPolicy, setAgreedPolicy] = useState(false);

  // Submission Confirmation State
  const [submittedResult, setSubmittedResult] = useState<{
    reportId: string;
    pin: string;
    title: string;
    securityDesk: LpuSecurityDesk;
    status: string;
  } | null>(null);

  const locationMeta = LPU_LOCATION_DETAILS[location];

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImageUrl(dataUrl);
      setImageName(file.name);
    } catch {
      showToast(
        "Image upload failed",
        "Please select a valid JPG, PNG, or WEBP photograph.",
        "error"
      );
    }
  }

  function handleLocationSelect(nextLoc: LpuLocation) {
    setLocation(nextLoc);
    const meta = LPU_LOCATION_DETAILS[nextLoc];
    setNearestLandmark(meta.nearbyLandmarks[0]);
    setSecurityDesk(meta.securityDesk);
  }

  function nextStep() {
    if (step === 1 && !imageUrl) {
      showToast(
        "Photograph required",
        "Upload an item photo or choose a quick sample photo to continue.",
        "error"
      );
      return;
    }
    if (step === 2) {
      if (!title.trim() || !description.trim()) {
        showToast(
          "Item details required",
          "Enter both an item title and a brief description.",
          "error"
        );
        return;
      }
    }
    if (step === 3 && !room.trim()) {
      showToast(
        "Room or spot required",
        "Specify the room number or spot inside the selected LPU block.",
        "error"
      );
      return;
    }
    setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!secretQuestion.trim() || !secretAnswer.trim()) {
      showToast(
        "Secret verification required",
        "Provide a secret verification question and answer for double-blind ownership checks.",
        "error"
      );
      return;
    }
    if (!agreedPolicy) {
      showToast(
        "Security deposit agreement required",
        "Please confirm that you agree to deposit the item at the designated LPU security desk.",
        "error"
      );
      return;
    }

    const fullDescription = [
      description.trim(),
      nearestLandmark ? `Nearest spot: ${nearestLandmark}.` : "",
      extraDetails.trim() ? `Identifying note: ${extraDetails.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const res = createReport({
      title: title.trim(),
      category,
      location,
      room: room.trim(),
      description: fullDescription,
      image_url: imageUrl,
      security_desk: securityDesk,
      secret_question: secretQuestion.trim(),
      secret_answer: secretAnswer.trim(),
      finder_reg_no: finderRegNo.replace(/\D/g, "") || undefined,
      student_id_reg_no:
        category === "ID Cards"
          ? studentIdRegNo.replace(/\D/g, "") || undefined
          : undefined,
      deposit_confirmed_now: depositConfirmedNow,
    });

    setSubmittedResult({
      reportId: res.reportId,
      pin: res.pin,
      title: res.item.title,
      securityDesk: res.item.security_desk,
      status: res.item.status,
    });

    showToast(
      `Report ${res.reportId} Submitted!`,
      `Added to LPU Campus Feed & My Reports. Custody PIN: ${res.pin}`,
      "success"
    );
  }

  if (submittedResult) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-emerald-300 p-6 sm:p-8 shadow-card space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              LPU Report Confirmed
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950 mt-0.5">
              Thank You for Helping an LPU Peer!
            </h1>
            <p className="text-sm text-slatebrand-700 mt-1">
              Your found item report is now live on the LPU Campus Feed and saved under My Reports on this device.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl bg-slatebrand-50 border border-slatebrand-200 p-4">
          <div>
            <p className="text-xs text-slatebrand-600">Unique Report ID</p>
            <p className="text-lg font-mono font-extrabold text-navy-900">
              {submittedResult.reportId}
            </p>
          </div>
          <div>
            <p className="text-xs text-slatebrand-600">
              4-Digit Custody PIN (Keep Private)
            </p>
            <p className="text-lg font-mono font-extrabold text-emerald-700">
              {submittedResult.pin}
            </p>
          </div>
          <div>
            <p className="text-xs text-slatebrand-600">Item Title</p>
            <p className="text-sm font-bold text-navy-900">
              {submittedResult.title}
            </p>
          </div>
          <div>
            <p className="text-xs text-slatebrand-600">Designated LPU Desk</p>
            <p className="text-sm font-bold text-navy-900">
              {submittedResult.securityDesk}
            </p>
          </div>
        </div>

        <p className="text-xs text-slatebrand-600 leading-relaxed bg-amber-50 border border-amber-200 rounded-xl p-3">
          <strong>Important:</strong> The 4-digit Custody PIN is never shown on public Campus Feed cards. Share it only with the LPU Security Guard or verified claimant during desk handover.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/my-reports"
            className="flex-1 min-h-[48px] rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" />
            <span>View in My Reports</span>
          </Link>
          <Link
            href="/"
            className="flex-1 min-h-[48px] rounded-xl border border-slatebrand-200 bg-white hover:bg-slatebrand-50 text-navy-900 text-sm font-bold flex items-center justify-center gap-2"
          >
            <span>Open Campus Feed</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header & Progress Stepper */}
      <div className="bg-white rounded-2xl border border-slatebrand-200 p-4 sm:p-6 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-navy-950">
              Report Found Item at LPU
            </h1>
            <p className="text-xs sm:text-sm text-slatebrand-600">
              Fast 4-step campus handover (~30 seconds) • Lovely Professional University only
            </p>
          </div>
          <span className="rounded-full bg-navy-900 text-white px-3 py-1 text-xs font-bold">
            Step {step} of 4
          </span>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { num: 1, label: "Photo" },
            { num: 2, label: "Details" },
            { num: 3, label: "LPU Block" },
            { num: 4, label: "Verify" },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num as 1 | 2 | 3 | 4);
              }}
              className={`rounded-xl py-2 px-2 text-center border text-xs font-bold transition-all ${
                step === s.num
                  ? "bg-navy-900 text-white border-navy-900"
                  : step > s.num
                  ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                  : "bg-slatebrand-50 text-slatebrand-500 border-slatebrand-200"
              }`}
            >
              {s.num}. {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form Steps */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slatebrand-200 p-5 sm:p-6 shadow-card space-y-5"
      >
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-navy-900">
              <Camera className="w-5 h-5 text-navy-700" />
              <h2 className="text-lg font-extrabold">
                Step 1: Upload Item Photograph (Mandatory)
              </h2>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {imageUrl ? (
              <div className="space-y-3">
                <div className="relative rounded-2xl overflow-hidden border border-slatebrand-200 bg-slatebrand-100 h-60 sm:h-72 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Found item preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slatebrand-600 truncate max-w-xs">
                    {imageName || "Selected photo preview"}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[42px] px-4 rounded-xl border border-slatebrand-200 bg-white hover:bg-slatebrand-50 text-xs font-bold text-navy-900 flex items-center gap-1.5"
                    >
                      <Upload className="w-4 h-4" />
                      Change Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl("");
                        setImageName("");
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="min-h-[42px] px-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-bold text-red-700 flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[190px] rounded-2xl border-2 border-dashed border-navy-300 bg-slatebrand-50/70 hover:bg-slatebrand-100/80 transition-colors flex flex-col items-center justify-center gap-2.5 p-6 text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-navy-900">
                  Tap to capture or upload item photograph
                </p>
                <p className="text-xs text-slatebrand-600">
                  Clear photo helps the rightful LPU owner identify it faster
                </p>
              </button>
            )}

            {/* Quick Demo Presets for rapid evaluation */}
            <div className="pt-2 border-t border-slatebrand-100">
              <p className="text-xs font-bold text-slatebrand-600 mb-2">
                Or select a quick prototype sample image:
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {SAMPLE_PRESET_PHOTOS.map((preset) => (
                  <button
                    key={preset.src}
                    type="button"
                    onClick={() => {
                      setImageUrl(preset.src);
                      setImageName(`${preset.label} (Demo Sample)`);
                    }}
                    className={`rounded-xl border p-1.5 text-center transition-all ${
                      imageUrl === preset.src
                        ? "border-navy-900 ring-2 ring-navy-700 bg-navy-50"
                        : "border-slatebrand-200 hover:border-navy-400 bg-white"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset.src}
                      alt={preset.label}
                      className="w-full h-12 object-cover rounded-lg mb-1"
                    />
                    <span className="text-[10px] font-bold text-navy-900 block truncate">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-extrabold text-navy-900">
              Step 2: Item Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="item-title"
                  className="block text-xs font-bold text-navy-900 mb-1.5"
                >
                  Item Title <span className="text-red-600">*</span>
                </label>
                <input
                  id="item-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Casio FX-991CW Calculator"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="item-category"
                  className="block text-xs font-bold text-navy-900 mb-1.5"
                >
                  Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="item-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm font-medium text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
                >
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {category === "ID Cards" && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3.5">
                <label
                  htmlFor="student-id-reg"
                  className="block text-xs font-bold text-red-950 mb-1"
                >
                  LPU Student Registration Number on Card (8 digits — masked publicly for Student ID FastTrack)
                </label>
                <input
                  id="student-id-reg"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={studentIdRegNo}
                  onChange={(e) =>
                    setStudentIdRegNo(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="e.g. 12214567"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-red-200 bg-white text-sm font-mono text-navy-950 focus:outline-none focus:ring-2 focus:ring-red-600"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="item-desc"
                className="block text-xs font-bold text-navy-900 mb-1.5"
              >
                Description (Public) <span className="text-red-600">*</span>
              </label>
              <textarea
                id="item-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe colour, brand, or where it was spotted — avoid revealing the secret verification detail."
                className="w-full p-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="item-extra"
                className="block text-xs font-bold text-navy-900 mb-1.5"
              >
                Optional Identifying Details
              </label>
              <input
                id="item-extra"
                type="text"
                value={extraDetails}
                onChange={(e) => setExtraDetails(e.target.value)}
                placeholder="e.g. Found with black pouch / lanyard attached"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-navy-700" />
              <h2 className="text-lg font-extrabold text-navy-900">
                Step 3: LPU Campus Location Only
              </h2>
            </div>

            <p className="text-xs text-slatebrand-600 bg-slatebrand-50 border border-slatebrand-200 rounded-xl p-3">
              CampusClaim accepts only verified locations inside{" "}
              <strong>Lovely Professional University, Phagwara</strong>. Outside-campus locations are disabled.
            </p>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-2">
                Select Documented LPU Campus Block / Facility{" "}
                <span className="text-red-600">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {LPU_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => handleLocationSelect(loc)}
                    className={`min-h-[46px] px-3 py-2 rounded-xl border text-xs font-bold text-left transition-all ${
                      location === loc
                        ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                        : "bg-slatebrand-50/70 text-navy-900 border-slatebrand-200 hover:border-navy-500"
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-navy-900 mb-2">
                Nearest Documented Spot in {location}
              </label>
              <div className="flex flex-wrap gap-2">
                {locationMeta.nearbyLandmarks.map((spot) => (
                  <button
                    key={spot}
                    type="button"
                    onClick={() => setNearestLandmark(spot)}
                    className={`min-h-[38px] px-3 rounded-full border text-xs font-semibold transition-all ${
                      nearestLandmark === spot
                        ? "bg-navy-700 text-white border-navy-700"
                        : "bg-white text-slatebrand-700 border-slatebrand-200 hover:border-navy-500"
                    }`}
                  >
                    {spot}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="room-number"
                  className="block text-xs font-bold text-navy-900 mb-1.5"
                >
                  Room Number / Exact Area <span className="text-red-600">*</span>
                </label>
                <input
                  id="room-number"
                  type="text"
                  required
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="e.g. Room 34-204 or Reading Hall 1"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="security-desk"
                  className="block text-xs font-bold text-navy-900 mb-1.5"
                >
                  LPU Security Desk <span className="text-red-600">*</span>
                </label>
                <select
                  id="security-desk"
                  value={securityDesk}
                  onChange={(e) =>
                    setSecurityDesk(e.target.value as LpuSecurityDesk)
                  }
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm font-medium text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
                >
                  {LPU_SECURITY_DESKS.map((desk) => (
                    <option key={desk} value={desk}>
                      {desk}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-navy-700" />
              <h2 className="text-lg font-extrabold text-navy-900">
                Step 4: Double-Blind Verification & Deposit
              </h2>
            </div>

            {/* Pre-filled verification question suggestions (Prototype Testing Improvement) */}
            <div>
              <p className="text-xs font-bold text-navy-900 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-navy-700" />
                Quick Verification Question Suggestions (tap to pre-fill):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_VERIFICATION_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setSecretQuestion(q)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold text-left transition-colors ${
                      secretQuestion === q
                        ? "bg-navy-900 text-white border-navy-900"
                        : "bg-slatebrand-50 text-slatebrand-700 border-slatebrand-200 hover:border-navy-400"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="secret-question"
                className="block text-xs font-bold text-navy-900 mb-1.5"
              >
                Secret Verification Question <span className="text-red-600">*</span>
              </label>
              <input
                id="secret-question"
                type="text"
                required
                value={secretQuestion}
                onChange={(e) => setSecretQuestion(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="secret-answer"
                  className="block text-xs font-bold text-navy-900 mb-1.5"
                >
                  Secret Answer (Never Shown Publicly){" "}
                  <span className="text-red-600">*</span>
                </label>
                <input
                  id="secret-answer"
                  type="text"
                  required
                  value={secretAnswer}
                  onChange={(e) => setSecretAnswer(e.target.value)}
                  placeholder="e.g. blue sticker / 4567"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="finder-reg"
                  className="block text-xs font-bold text-navy-900 mb-1.5"
                >
                  Your LPU Reg. No. (optional, kept private)
                </label>
                <input
                  id="finder-reg"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  value={finderRegNo}
                  onChange={(e) =>
                    setFinderRegNo(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="e.g. 12214567"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-slatebrand-200 bg-slatebrand-50/60 text-sm font-mono text-navy-950 focus:outline-none focus:ring-2 focus:ring-navy-700 focus:bg-white"
                />
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl bg-slatebrand-50 border border-slatebrand-200 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={depositConfirmedNow}
                  onChange={(e) => setDepositConfirmedNow(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded border-slatebrand-300 text-navy-900 focus:ring-navy-700"
                />
                <span className="text-xs sm:text-sm text-navy-900">
                  <strong>Already handed to guard?</strong> Mark as{" "}
                  <span className="font-semibold text-emerald-700">
                    Available at Security
                  </span>{" "}
                  immediately (uncheck if you are about to drop it off at{" "}
                  <strong>{securityDesk}</strong>).
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer pt-2 border-t border-slatebrand-200">
                <input
                  type="checkbox"
                  checked={agreedPolicy}
                  onChange={(e) => setAgreedPolicy(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded border-slatebrand-300 text-navy-900 focus:ring-navy-700"
                />
                <span className="text-xs sm:text-sm text-navy-900">
                  <strong>Security Deposit Agreement:</strong> I confirm this item was found inside LPU campus and will be deposited at{" "}
                  <strong>{securityDesk}</strong> with no private contact details shared publicly.{" "}
                  <span className="text-red-600">*</span>
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Step Navigation Buttons */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slatebrand-100">
          {step > 1 ? (
            <button
              type="button"
              onClick={() =>
                setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev))
              }
              className="min-h-[48px] px-5 rounded-xl border border-slatebrand-200 bg-white hover:bg-slatebrand-50 text-sm font-bold text-navy-900 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="min-h-[48px] px-6 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-bold flex items-center gap-2 shadow-sm"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="min-h-[48px] px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-extrabold flex items-center gap-2 shadow-sm"
            >
              <Shield className="w-4 h-4" />
              <span>Submit Report</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
