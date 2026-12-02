import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CampusProvider } from "@/lib/CampusContext";
import { ToastProvider } from "@/components/layout/ToastProvider";
import { GlobalHeader } from "@/components/layout/GlobalHeader";
import {
  DesktopNavigation,
  MobileBottomNavigation,
} from "@/components/layout/Navigation";
import { CAMPUS_IDENTITY } from "@/lib/lpu-constants";

export const metadata: Metadata = {
  title: `${CAMPUS_IDENTITY.brand} — ${CAMPUS_IDENTITY.university} Lost & Found`,
  description: `Exclusive Lost & Found Management Platform for ${CAMPUS_IDENTITY.university}, ${CAMPUS_IDENTITY.cityStateCountry} (${CAMPUS_IDENTITY.campusScale}).`,
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/campusclaim-shield.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F213E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans min-h-screen flex flex-col bg-slatebrand-50 text-navy-950 antialiased">
        <CampusProvider>
          <ToastProvider>
            <GlobalHeader />
            <DesktopNavigation />
            <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 pb-24 md:pb-12">
              {children}
            </main>
            <footer className="hidden md:block border-t border-slatebrand-200 bg-white py-5 text-xs text-slatebrand-600">
              <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-navy-900">
                  {CAMPUS_IDENTITY.brand} • {CAMPUS_IDENTITY.university} ({CAMPUS_IDENTITY.campusScale})
                </p>
                <p>
                  {CAMPUS_IDENTITY.cityStateCountry} • {CAMPUS_IDENTITY.projectCourse} Prototype (Local Demo Mode — D1 Schema Ready)
                </p>
              </div>
            </footer>
            <MobileBottomNavigation />
          </ToastProvider>
        </CampusProvider>
      </body>
    </html>
  );
}
