import {
  generateFourDigitPin,
  hashSecretAnswer,
  verifySecretAnswer,
} from "./crypto";
import { createInitialDemoBundle } from "./demo-data";
import {
  LPU_LOCATIONS,
  LPU_LOCATION_DETAILS,
  LPU_SECURITY_DESKS,
  MAX_VERIFICATION_ATTEMPTS,
  maskRegistrationNumber,
  ItemStatus,
} from "./lpu-constants";
import {
  ClaimRecord,
  CreateReportInput,
  CustodyRecord,
  ItemRecord,
  PublicItemView,
  VerificationAttemptResult,
} from "./types";

const STORAGE_KEY = "campusclaim_lpu_store_v1";

export interface CampusStoreState {
  items: ItemRecord[];
  claims: ClaimRecord[];
  custody: CustodyRecord[];
  myReportIds: string[];
}

function isValidLpuLocation(location: string): boolean {
  return (LPU_LOCATIONS as readonly string[]).includes(location);
}

function isValidLpuSecurityDesk(desk: string): boolean {
  return (LPU_SECURITY_DESKS as readonly string[]).includes(desk);
}

/**
 * Strips sensitive fields (PIN, secret_answer_hash, raw student/finder reg numbers)
 * so public dashboard cards and detail pages NEVER expose private data.
 */
export function toPublicItemView(
  item: ItemRecord,
  custody?: CustodyRecord
): PublicItemView {
  const fallbackDesk = LPU_LOCATION_DETAILS[item.location].securityDesk;
  return {
    id: item.id,
    title: item.title,
    category: item.category,
    location: item.location,
    room: item.room,
    description: item.description,
    image_url: item.image_url,
    status: item.status,
    secret_question: item.secret_question,
    created_at: item.created_at,
    updated_at: item.updated_at,
    is_demo: item.is_demo,
    security_desk: custody?.security_desk ?? fallbackDesk,
    deposit_status: custody?.deposit_status ?? "pending",
    handover_status: custody?.handover_status ?? "awaiting",
    deposited_at: custody?.deposited_at ?? null,
    collected_at: custody?.collected_at ?? null,
    masked_student_id: item.student_id_reg_no
      ? maskRegistrationNumber(item.student_id_reg_no)
      : undefined,
  };
}

/**
 * Modular repository abstraction designed so localStorage can be swapped
 * cleanly with Cloudflare D1 REST/Worker endpoints without changing UI logic.
 */
export class LocalCampusRepository {
  private load(): CampusStoreState {
    if (typeof window === "undefined") {
      return createInitialDemoBundle();
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createInitialDemoBundle();
        this.save(seed);
        return seed;
      }
      const parsed = JSON.parse(raw) as CampusStoreState;
      if (!Array.isArray(parsed.items) || !Array.isArray(parsed.custody)) {
        const seed = createInitialDemoBundle();
        this.save(seed);
        return seed;
      }
      return parsed;
    } catch {
      const seed = createInitialDemoBundle();
      return seed;
    }
  }

  private save(state: CampusStoreState): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  getState(): CampusStoreState {
    return this.load();
  }

  resetDemoData(): CampusStoreState {
    const seed = createInitialDemoBundle();
    this.save(seed);
    return seed;
  }

  listPublicItems(): PublicItemView[] {
    const state = this.load();
    const custodyMap = new Map(state.custody.map((c) => [c.item_id, c]));
    return state.items
      .map((item) => toPublicItemView(item, custodyMap.get(item.id)))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }

  getPublicItemById(id: string): PublicItemView | null {
    const state = this.load();
    const item = state.items.find((i) => i.id === id);
    if (!item) return null;
    const custody = state.custody.find((c) => c.item_id === id);
    return toPublicItemView(item, custody);
  }

  getClaimForItem(itemId: string): ClaimRecord | null {
    const state = this.load();
    const matches = state.claims.filter((c) => c.item_id === itemId);
    if (matches.length === 0) return null;
    return matches[matches.length - 1];
  }

  searchIdCardByRegistration(regNo: string): PublicItemView | null {
    const cleaned = regNo.replace(/\D/g, "");
    if (cleaned.length !== 8) return null;
    const state = this.load();
    const item = state.items.find(
      (i) =>
        i.category === "ID Cards" &&
        i.student_id_reg_no === cleaned &&
        i.status !== "Closed"
    );
    if (!item) return null;
    const custody = state.custody.find((c) => c.item_id === item.id);
    return toPublicItemView(item, custody);
  }

  createReport(
    input: CreateReportInput
  ): { item: PublicItemView; pin: string; reportId: string } {
    if (!isValidLpuLocation(input.location)) {
      throw new Error(
        "Outside-campus locations are prohibited. Select a documented LPU block or facility."
      );
    }
    if (!isValidLpuSecurityDesk(input.security_desk)) {
      throw new Error("Invalid LPU Security Desk selected.");
    }

    const state = this.load();
    const now = new Date().toISOString();
    const numericSuffix = Math.floor(2500 + Math.random() * 7400);
    const reportId = `LPU-${numericSuffix}`;
    const pin = generateFourDigitPin();
    const initialStatus: ItemStatus = input.deposit_confirmed_now
      ? "Available at Security"
      : "Pending Deposit";

    const newItem: ItemRecord = {
      id: reportId,
      title: input.title.trim(),
      category: input.category,
      location: input.location,
      room: input.room.trim() || "Near Main Desk",
      description: input.description.trim(),
      image_url: input.image_url,
      status: initialStatus,
      pin,
      secret_question: input.secret_question.trim(),
      secret_answer_hash: hashSecretAnswer(input.secret_answer),
      finder_reg_no: input.finder_reg_no?.trim() || null,
      claimant_reg_no: null,
      created_at: now,
      updated_at: now,
      is_demo: false,
      student_id_reg_no:
        input.category === "ID Cards" && input.student_id_reg_no
          ? input.student_id_reg_no.replace(/\D/g, "")
          : null,
    };

    const newCustody: CustodyRecord = {
      id: `CUST-${numericSuffix}`,
      item_id: reportId,
      security_desk: input.security_desk,
      deposit_status: input.deposit_confirmed_now ? "in_custody" : "pending",
      handover_status: "awaiting",
      deposited_at: input.deposit_confirmed_now ? now : null,
      collected_at: null,
    };

    const nextState: CampusStoreState = {
      ...state,
      items: [newItem, ...state.items],
      custody: [newCustody, ...state.custody],
      myReportIds: [reportId, ...state.myReportIds],
    };
    this.save(nextState);

    return {
      item: toPublicItemView(newItem, newCustody),
      pin,
      reportId,
    };
  }

  submitVerificationAttempt(
    itemId: string,
    claimantRegNo: string,
    answer: string
  ): VerificationAttemptResult {
    const state = this.load();
    const itemIdx = state.items.findIndex((i) => i.id === itemId);
    if (itemIdx === -1) {
      return {
        success: false,
        attemptsUsed: 0,
        attemptsRemaining: 0,
        locked: true,
        message: "Item record not found.",
      };
    }

    const item = state.items[itemIdx];
    const custody = state.custody.find((c) => c.item_id === itemId);
    const desk =
      custody?.security_desk ?? LPU_LOCATION_DETAILS[item.location].securityDesk;

    let claim = state.claims.find((c) => c.item_id === itemId);
    if (!claim) {
      claim = {
        id: `CLM-${Date.now().toString().slice(-5)}`,
        item_id: itemId,
        claimant_reg_no: claimantRegNo.trim() || "LPU-STUDENT",
        verification_status: "pending",
        attempts: 0,
        created_at: new Date().toISOString(),
      };
      state.claims.push(claim);
    }

    if (
      claim.verification_status === "locked" ||
      claim.attempts >= MAX_VERIFICATION_ATTEMPTS
    ) {
      return {
        success: false,
        attemptsUsed: claim.attempts,
        attemptsRemaining: 0,
        locked: true,
        message:
          "Maximum 3 verification attempts reached. Visit the LPU Security Desk in person with your student ID for manual review.",
      };
    }

    if (claim.verification_status === "verified") {
      return {
        success: true,
        attemptsUsed: claim.attempts,
        attemptsRemaining: MAX_VERIFICATION_ATTEMPTS - claim.attempts,
        locked: false,
        message: "Ownership already verified for this item.",
        collectionInstructions: {
          securityDesk: desk,
          location: item.location,
          deskHours: LPU_LOCATION_DETAILS[item.location].deskHours,
          referenceId: item.id,
        },
      };
    }

    claim.attempts += 1;
    claim.claimant_reg_no = claimantRegNo.trim() || claim.claimant_reg_no;
    const isMatch = verifySecretAnswer(answer, item.secret_answer_hash);
    const now = new Date().toISOString();

    if (isMatch) {
      claim.verification_status = "verified";
      state.items[itemIdx] = {
        ...item,
        status:
          item.status === "Collected" ? "Collected" : "Verification Successful",
        claimant_reg_no: claim.claimant_reg_no,
        updated_at: now,
      };
      if (custody && custody.handover_status === "awaiting") {
        custody.handover_status = "ready_for_handover";
      }
      this.save(state);
      return {
        success: true,
        attemptsUsed: claim.attempts,
        attemptsRemaining: MAX_VERIFICATION_ATTEMPTS - claim.attempts,
        locked: false,
        message:
          "Ownership verified! Proceed to the designated LPU security desk to collect your item.",
        collectionInstructions: {
          securityDesk: desk,
          location: item.location,
          deskHours: LPU_LOCATION_DETAILS[item.location].deskHours,
          referenceId: item.id,
        },
      };
    }

    const remaining = Math.max(0, MAX_VERIFICATION_ATTEMPTS - claim.attempts);
    if (remaining === 0) {
      claim.verification_status = "locked";
    } else {
      state.items[itemIdx] = {
        ...item,
        status:
          item.status === "Available at Security"
            ? "Claim Requested"
            : item.status,
        updated_at: now,
      };
    }
    this.save(state);

    return {
      success: false,
      attemptsUsed: claim.attempts,
      attemptsRemaining: remaining,
      locked: remaining === 0,
      message:
        remaining === 0
          ? "Verification locked after 3 incorrect attempts. Please visit the LPU Security Desk with valid student identification."
          : `Answer did not match the finder's hidden detail. You have ${remaining} attempt${
              remaining === 1 ? "" : "s"
            } remaining.`,
    };
  }

  // Guard Mode Methods — strictly separated from public listings
  guardConfirmDeposit(itemId: string): boolean {
    const state = this.load();
    const item = state.items.find((i) => i.id === itemId);
    const custody = state.custody.find((c) => c.item_id === itemId);
    if (!item || !custody) return false;
    const now = new Date().toISOString();
    item.status = "Available at Security";
    item.updated_at = now;
    custody.deposit_status = "in_custody";
    custody.deposited_at = now;
    this.save(state);
    return true;
  }

  guardUpdateStatus(itemId: string, status: ItemStatus): boolean {
    const state = this.load();
    const item = state.items.find((i) => i.id === itemId);
    const custody = state.custody.find((c) => c.item_id === itemId);
    if (!item || !custody) return false;
    const now = new Date().toISOString();
    item.status = status;
    item.updated_at = now;
    if (status === "Available at Security") {
      custody.deposit_status = "in_custody";
      custody.deposited_at = custody.deposited_at ?? now;
    } else if (status === "Collected") {
      custody.deposit_status = "in_custody";
      custody.handover_status = "handed_over";
      custody.collected_at = now;
    }
    this.save(state);
    return true;
  }

  guardVerifyPinAndHandover(
    itemId: string,
    enteredPin: string
  ): { ok: boolean; message: string } {
    const state = this.load();
    const item = state.items.find((i) => i.id === itemId);
    const custody = state.custody.find((c) => c.item_id === itemId);
    if (!item || !custody) {
      return { ok: false, message: "Item record not found." };
    }
    if (enteredPin.trim() !== item.pin) {
      return {
        ok: false,
        message: "Incorrect 4-digit Custody PIN. Physical handover denied.",
      };
    }
    const now = new Date().toISOString();
    item.status = "Collected";
    item.updated_at = now;
    custody.deposit_status = "in_custody";
    custody.deposited_at = custody.deposited_at ?? now;
    custody.handover_status = "handed_over";
    custody.collected_at = now;
    this.save(state);
    return {
      ok: true,
      message: `PIN verified! ${item.id} (${item.title}) marked as Collected.`,
    };
  }
}

export const campusRepository = new LocalCampusRepository();
