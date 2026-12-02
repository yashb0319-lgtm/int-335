// STRICT LPU-ONLY CONSTANTS & DOMAIN DEFINITIONS
// Exclusive to Lovely Professional University, Phagwara, Punjab, India (600-Acre Campus)

export const CAMPUS_IDENTITY = {
  brand: "CampusClaim",
  university: "Lovely Professional University",
  shortUniversity: "LPU",
  cityStateCountry: "Phagwara, Punjab, India",
  campusScale: "600-Acre Campus",
  projectCourse: "INT335 Design Thinking CA2",
} as const;

export const LPU_LOCATIONS = [
  "Block 26",
  "Block 29",
  "Block 34",
  "Block 38",
  "Central Library",
  "Central Security Office",
  "Mess Hall 1",
  "Mess Hall 2 (North)",
] as const;

export type LpuLocation = (typeof LPU_LOCATIONS)[number];

export const LPU_SECURITY_DESKS = [
  "Block 26 Security Desk",
  "Block 29 Security Desk",
  "Block 34 Security Desk",
  "Block 38 Security Desk",
  "Central Library Security Desk",
  "Central Security Office",
  "Mess Hall 1 Security Desk",
  "Mess Hall 2 (North) Security Desk",
] as const;

export type LpuSecurityDesk = (typeof LPU_SECURITY_DESKS)[number];

export interface LpuLocationMeta {
  id: LpuLocation;
  label: string;
  securityDesk: LpuSecurityDesk;
  deskHours: string;
  zoneLabel: string;
  // Illustrative relative map coordinates (percentage 0-100) — NOT GPS coordinates
  mapX: number;
  mapY: number;
  nearbyLandmarks: string[];
}

export const LPU_LOCATION_DETAILS: Record<LpuLocation, LpuLocationMeta> = {
  "Block 26": {
    id: "Block 26",
    label: "Block 26",
    securityDesk: "Block 26 Security Desk",
    deskHours: "08:00 AM – 08:00 PM (Mon–Sat)",
    zoneLabel: "Academic & Lecture Zone",
    mapX: 22,
    mapY: 32,
    nearbyLandmarks: ["Ground Floor Entrance", "Main Stairwell", "Lecture Halls"],
  },
  "Block 29": {
    id: "Block 29",
    label: "Block 29",
    securityDesk: "Block 29 Security Desk",
    deskHours: "08:00 AM – 08:00 PM (Mon–Sat)",
    zoneLabel: "Academic & Lab Zone",
    mapX: 43,
    mapY: 26,
    nearbyLandmarks: ["Lobby Notice Board", "Lab Corridor", "Atrium Seating"],
  },
  "Block 34": {
    id: "Block 34",
    label: "Block 34",
    securityDesk: "Block 34 Security Desk",
    deskHours: "08:00 AM – 09:00 PM (Daily)",
    zoneLabel: "CSE / Engineering Zone",
    mapX: 66,
    mapY: 28,
    nearbyLandmarks: ["Room 34-204 Corridor", "Computer Labs", "Ground Reception"],
  },
  "Block 38": {
    id: "Block 38",
    label: "Block 38",
    securityDesk: "Block 38 Security Desk",
    deskHours: "08:00 AM – 08:00 PM (Mon–Sat)",
    zoneLabel: "Engineering & Innovation Zone",
    mapX: 81,
    mapY: 42,
    nearbyLandmarks: ["Main Foyer", "Seminar Hall", "Basement Passage"],
  },
  "Central Library": {
    id: "Central Library",
    label: "Central Library",
    securityDesk: "Central Library Security Desk",
    deskHours: "08:00 AM – 11:00 PM (Daily)",
    zoneLabel: "Central Academic Hub",
    mapX: 50,
    mapY: 51,
    nearbyLandmarks: ["Baggage Counter", "Reading Hall Floor 1", "Reference Section"],
  },
  "Central Security Office": {
    id: "Central Security Office",
    label: "Central Security Office",
    securityDesk: "Central Security Office",
    deskHours: "24/7 Campus Security Hub",
    zoneLabel: "LPU Central Security Hub",
    mapX: 30,
    mapY: 64,
    nearbyLandmarks: ["Main Gate Security Control", "Lost & Found Vault", "Help Desk"],
  },
  "Mess Hall 1": {
    id: "Mess Hall 1",
    label: "Mess Hall 1",
    securityDesk: "Mess Hall 1 Security Desk",
    deskHours: "07:00 AM – 10:30 PM (Daily)",
    zoneLabel: "Residential & Dining Zone",
    mapX: 55,
    mapY: 75,
    nearbyLandmarks: ["Dining Entrance", "Tray Return Counter", "Water Station"],
  },
  "Mess Hall 2 (North)": {
    id: "Mess Hall 2 (North)",
    label: "Mess Hall 2 (North)",
    securityDesk: "Mess Hall 2 (North) Security Desk",
    deskHours: "07:00 AM – 10:30 PM (Daily)",
    zoneLabel: "North Dining Zone",
    mapX: 76,
    mapY: 70,
    nearbyLandmarks: ["North Entrance Gate", "Seating Wing B", "Handwash Area"],
  },
};

export const ITEM_CATEGORIES = [
  "Electronics",
  "ID Cards",
  "Bags",
  "Wallets",
  "Keys",
  "Books",
  "Accessories",
  "Other",
] as const;

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const ITEM_STATUSES = [
  "Pending Deposit",
  "Available at Security",
  "Claim Requested",
  "Verification Successful",
  "Collected",
  "Closed",
] as const;

export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const SUGGESTED_VERIFICATION_QUESTIONS = [
  "What is the unique mark or scratch on this item?",
  "What colour is the hidden sticker or inner lining?",
  "What are the last four digits of its serial number or reg. no.?",
  "What specific item or card is tucked inside?",
  "What text or name is written on the inside cover?",
] as const;

export const MAX_VERIFICATION_ATTEMPTS = 3;

export const FUTURE_ROADMAP_ITEMS = [
  {
    title: "Automated ID Number Blurring",
    description: "On-device redaction of LPU registration numbers and photos before public listing.",
    tag: "Planned Privacy",
  },
  {
    title: "Offline Queue for Basement Dead Zones",
    description: "Automatic background sync when reporting from low-signal basement lecture halls.",
    tag: "Planned Reliability",
  },
  {
    title: "University UMS / ERP Integration",
    description: "Direct student verification and lost-item alerts through LPU UMS.",
    tag: "Future Institutional API",
  },
  {
    title: "AI-Based Image Recognition",
    description: "Auto-tagging of item category, brand, and colour from uploaded photographs.",
    tag: "Planned AI",
  },
  {
    title: "LPU Touch RFID Integration",
    description: "Tap-to-verify student ID cards directly at LPU security desks.",
    tag: "Planned Hardware",
  },
  {
    title: "WhatsApp Business API Notifications",
    description: "Instant alerts when a matching item or ID card is deposited at security.",
    tag: "Planned Messaging",
  },
] as const;

export function maskRegistrationNumber(regNo?: string | null): string {
  if (!regNo) return "••••••••";
  const cleaned = regNo.replace(/\D/g, "");
  if (cleaned.length < 4) return "••••••••";
  return `${cleaned.slice(0, 2)}••••${cleaned.slice(-2)}`;
}
