# CampusClaim — LPU Exclusive Lost & Found Management Platform

**Lovely Professional University • Phagwara, Punjab, India • 600-Acre Campus**

Built for **INT335 Design Thinking CA2**, **CampusClaim** is a mobile-first Progressive Web App-style Lost & Found Management Platform exclusively designed for **Lovely Professional University (LPU)**.

---

## Strict LPU-Only Scope

All reports, security desks, interactive map pins, and fictional demonstration records are restricted strictly to documented LPU campus locations:

1. **Block 26** (`Block 26 Security Desk`)
2. **Block 29** (`Block 29 Security Desk`)
3. **Block 34** (`Block 34 Security Desk`)
4. **Block 38** (`Block 38 Security Desk`)
5. **Central Library** (`Central Library Security Desk`)
6. **Central Security Office** (`Central Security Office`)
7. **Mess Hall 1** (`Mess Hall 1 Security Desk`)
8. **Mess Hall 2 (North)** (`Mess Hall 2 (North) Security Desk`)

No outside-campus locations, external universities, or unverified geographic GPS claims exist anywhere in the application.

---

## Implemented Features

1. **Global Header & Navigation (`/` + Fixed Mobile Bottom Bar + Desktop Top Nav)**
   - Shield logo, `LPU 600-Acre Campus` identity, green `LIVE` indicator, `DEMO DATA` transparency badge, `My Reports` counter, and red `Lost ID` emergency shortcut.
   - No mandatory university login required.
2. **Live Campus Feed (`/`)**
   - Summary counters (Total Active/Available, Currently at Security, Successfully Collected).
   - Search by item name, category, LPU block, security desk, or 8-digit registration number.
   - Location dropdown, `Available at Security` toggle, and sticky category quick-chips on mobile.
   - Public item cards never expose 4-digit Custody PINs or secret verification answers.
3. **Item Details & Double-Blind Verification (`/items/[id]`)**
   - Finder's secret verification question compared against SHA-256 hashed answer (`src/lib/crypto.ts`).
   - Strict 3-attempt limit (`MAX_VERIFICATION_ATTEMPTS = 3`) with automatic lockout and collection instructions upon verification.
4. **4-Step Report Found Item (`/report`)**
   - Step 1: Mandatory photo upload + preview + change/remove + quick demo presets.
   - Step 2: Item info + category + optional 8-digit registration number for ID cards.
   - Step 3: Strictly LPU campus block, nearest documented spot, room number, and LPU security desk.
   - Step 4: Pre-filled verification question suggestions, secret answer, and security deposit agreement.
   - Generates unique Report ID + 4-digit Custody PIN and persists locally to Campus Feed & My Reports.
5. **Student ID FastTrack (`/fasttrack`)**
   - Emergency 8-digit LPU registration number lookup with masked ID display (`12••••67`), 3-attempt verification, and security desk collection instructions.
6. **Interactive LPU Campus Map (`/map`)**
   - Clean illustrative LPU campus schematic (explicitly marked non-GPS) with clickable pins, live item counts per block, desk hours, and 1-tap Campus Feed filtering.
7. **Security Guard Mode (`/guard`)**
   - Separate prototype portal designed for security staff on older Android devices: high-contrast UI, 48px+ touch targets, minimal-typing quick intake, custody confirmation, status updates, and 4-digit PIN handover verification (`Collected`).
8. **My Reports (`/my-reports`)**
   - Device-persisted list of reports created from the current browser with status tracking and toggleable private Custody PIN.

---

## Database & Persistence Architecture

- **Prototype Persistence**: Modular repository (`src/lib/storage.ts`) backed by `localStorage` with initial fictional LPU demonstration data (`src/lib/demo-data.ts`).
- **Cloudflare D1 Schema**: Included at [`db/schema.sql`](db/schema.sql) with `items`, `claims`, and `custody` tables and strict `CHECK` constraints enforcing LPU-only locations and security desks.

---

## Fictional Demo Evaluation Reference

> **Note:** All records below are **fictional demonstration data** for prototype testing and do not represent real LPU items or students.

| Item ID | Title | LPU Location | Demo Secret Answer | Demo PIN (Guard Mode) |
| :--- | :--- | :--- | :--- | :--- |
| `LPU-2401` | Casio FX-991CW Scientific Calculator | Block 34 | `orange` | `4829` |
| `LPU-2402` | LPU Student ID Card (Reg: `12214567`) | Block 29 | `4567` | `7315` |
| `LPU-2403` | Black Leather Bi-Fold Wallet | Central Library | `sbi` | `6194` |
| `LPU-2404` | White Wireless Earbuds Charging Case | Block 26 | `blue dot` | `2940` |
| `LPU-2405` | Blue Insulated Steel Water Bottle | Mess Hall 1 | `arjun` | `5082` |
| `LPU-2406` | 65W USB-C Laptop Charger | Block 38 | `yellow` | `8371` |
| `LPU-2407` | INT335 Spiral Project Notebook | Block 34 | `k22gp` | `1946` |
| `LPU-2409` | LPU Student ID Card (Reg: `12309876`) | Central Security Office | `9876` | `9104` |

---

## Planned Future Improvements (Not Active in Prototype)

Clearly separated in the UI and roadmap:
- Automated image blurring for student ID numbers
- Offline submission queue for basement lecture hall dead zones
- University UMS / ERP integration
- AI-based image recognition
- LPU Touch RFID integration
- WhatsApp Business API notifications

---

## Local Setup & Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Typecheck & production build
npm run typecheck
npm run lint
npm run build
```

Open `http://localhost:3000` in your browser.
