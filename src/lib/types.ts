import {
  ItemCategory,
  ItemStatus,
  LpuLocation,
  LpuSecurityDesk,
} from "./lpu-constants";

export interface ItemRecord {
  id: string;
  title: string;
  category: ItemCategory;
  location: LpuLocation;
  room: string;
  description: string;
  image_url: string;
  status: ItemStatus;
  // Four-digit custody PIN: ONLY used in Guard Mode / My Reports confirmation, NEVER on public cards
  pin: string;
  secret_question: string;
  // Hex SHA-256 hash of normalized answer: NEVER exposed in UI
  secret_answer_hash: string;
  finder_reg_no: string | null;
  claimant_reg_no: string | null;
  created_at: string;
  updated_at: string;
  // Metadata for UI transparency
  is_demo?: boolean;
  // For Student ID FastTrack (fictional demonstration registration number linked to ID Card item)
  student_id_reg_no?: string | null;
}

export interface ClaimRecord {
  id: string;
  item_id: string;
  claimant_reg_no: string;
  verification_status: "pending" | "verified" | "locked" | "rejected";
  attempts: number;
  created_at: string;
}

export interface CustodyRecord {
  id: string;
  item_id: string;
  security_desk: LpuSecurityDesk;
  deposit_status: "pending" | "in_custody";
  handover_status: "awaiting" | "ready_for_handover" | "handed_over";
  deposited_at: string | null;
  collected_at: string | null;
}

export interface PublicItemView {
  id: string;
  title: string;
  category: ItemCategory;
  location: LpuLocation;
  room: string;
  description: string;
  image_url: string;
  status: ItemStatus;
  secret_question: string;
  created_at: string;
  updated_at: string;
  is_demo?: boolean;
  security_desk: LpuSecurityDesk;
  deposit_status: CustodyRecord["deposit_status"];
  handover_status: CustodyRecord["handover_status"];
  deposited_at: string | null;
  collected_at: string | null;
  // Masked ID only when item is an ID card
  masked_student_id?: string;
}

export interface CreateReportInput {
  title: string;
  category: ItemCategory;
  location: LpuLocation;
  room: string;
  description: string;
  image_url: string;
  security_desk: LpuSecurityDesk;
  secret_question: string;
  secret_answer: string;
  finder_reg_no?: string;
  student_id_reg_no?: string;
  deposit_confirmed_now?: boolean;
}

export interface VerificationAttemptResult {
  success: boolean;
  attemptsUsed: number;
  attemptsRemaining: number;
  locked: boolean;
  message: string;
  collectionInstructions?: {
    securityDesk: LpuSecurityDesk;
    location: LpuLocation;
    deskHours: string;
    referenceId: string;
  };
}
