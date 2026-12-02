"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  MapPin,
  PlusCircle,
  FileText,
  ShieldAlert,
  CreditCard,
} from "lucide-react";

export const NAV_SECTIONS = [
  { href: "/", label: "Campus Feed", shortLabel: "Feed", icon: LayoutGrid },
  { href: "/map", label: "Interactive LPU Map", shortLabel: "LPU Map", icon: MapPin },
  { href: "/report", label: "Report Found", shortLabel: "Report", icon: PlusCircle },
  { href: "/my-reports", label: "My Reports", shortLabel: "Reports", icon: FileText },
  { href: "/fasttrack", label: "Student ID FastTrack", shortLabel: "Lost ID", icon: CreditCard },
  { href: "/guard", label: "Guard Mode", shortLabel: "Guard", icon: ShieldAlert },
] as const;

export function DesktopNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="LPU CampusClaim Sections"
      className="hidden md:block bg-white border-b border-slatebrand-200 sticky top-[94px] z-30"
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-1 py-2">
          {NAV_SECTIONS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            const isReport = item.href === "/report";
            const isGuard = item.href === "/guard";

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? isGuard
                      ? "bg-amber-950 text-amber-100 shadow-sm"
                      : "bg-navy-900 text-white shadow-sm"
                    : isReport
                    ? "bg-navy-700/10 text-navy-900 hover:bg-navy-700/20"
                    : "text-slatebrand-700 hover:bg-slatebrand-100 hover:text-navy-900"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <Link
          href="/report"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 hover:bg-navy-800 text-white text-sm font-bold shadow-sm transition-colors shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Report Found Item</span>
        </Link>
      </div>
    </nav>
  );
}

export function MobileBottomNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slatebrand-200 shadow-[0_-4px_16px_rgba(15,33,62,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-6 items-stretch">
        {NAV_SECTIONS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          const isReport = item.href === "/report";

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-h-[58px] px-1 py-1.5 text-[10px] font-semibold transition-colors ${
                active
                  ? "text-navy-900 bg-slatebrand-100/80 border-t-2 border-navy-800"
                  : isReport
                  ? "text-navy-700 font-bold"
                  : "text-slatebrand-600 hover:text-navy-900"
              }`}
            >
              <Icon
                className={`w-5 h-5 mb-0.5 ${
                  isReport && !active ? "text-navy-700" : ""
                }`}
              />
              <span className="truncate max-w-full leading-tight">
                {item.shortLabel}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
