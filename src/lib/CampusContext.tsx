"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ItemStatus, LpuLocation } from "./lpu-constants";
import { CampusStoreState, campusRepository, toPublicItemView } from "./storage";
import {
  ClaimRecord,
  CreateReportInput,
  CustodyRecord,
  ItemRecord,
  PublicItemView,
  VerificationAttemptResult,
} from "./types";

interface CampusContextValue {
  ready: boolean;
  publicItems: PublicItemView[];
  myReportIds: string[];
  myReportItems: Array<{
    publicView: PublicItemView;
    pin: string;
  }>;
  claims: ClaimRecord[];
  // Guard-only accessors (used strictly inside Guard Mode portal)
  guardItems: Array<{
    item: ItemRecord;
    custody: CustodyRecord | undefined;
  }>;
  selectedMapLocation: LpuLocation | "All";
  setSelectedMapLocation: (loc: LpuLocation | "All") => void;
  refresh: () => void;
  resetDemoData: () => void;
  createReport: (
    input: CreateReportInput
  ) => { item: PublicItemView; pin: string; reportId: string };
  submitVerification: (
    itemId: string,
    claimantRegNo: string,
    answer: string
  ) => VerificationAttemptResult;
  searchIdByRegNo: (regNo: string) => PublicItemView | null;
  getClaimForItem: (itemId: string) => ClaimRecord | null;
  guardConfirmDeposit: (itemId: string) => boolean;
  guardUpdateStatus: (itemId: string, status: ItemStatus) => boolean;
  guardVerifyPinAndHandover: (
    itemId: string,
    enteredPin: string
  ) => { ok: boolean; message: string };
}

const CampusContext = createContext<CampusContextValue | null>(null);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<CampusStoreState>(() =>
    campusRepository.getState()
  );
  const [ready, setReady] = useState(false);
  const [selectedMapLocation, setSelectedMapLocation] = useState<
    LpuLocation | "All"
  >("All");

  const refresh = useCallback(() => {
    setStore(campusRepository.getState());
  }, []);

  useEffect(() => {
    setStore(campusRepository.getState());
    setReady(true);

    const onStorage = () => {
      setStore(campusRepository.getState());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const custodyMap = useMemo(
    () => new Map(store.custody.map((c) => [c.item_id, c])),
    [store.custody]
  );

  const publicItems = useMemo(() => {
    return store.items
      .map((item) => toPublicItemView(item, custodyMap.get(item.id)))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }, [store.items, custodyMap]);

  const myReportItems = useMemo(() => {
    const idSet = new Set(store.myReportIds);
    return store.items
      .filter((item) => idSet.has(item.id))
      .map((item) => ({
        publicView: toPublicItemView(item, custodyMap.get(item.id)),
        pin: item.pin,
      }))
      .sort(
        (a, b) =>
          new Date(b.publicView.created_at).getTime() -
          new Date(a.publicView.created_at).getTime()
      );
  }, [store.items, store.myReportIds, custodyMap]);

  const guardItems = useMemo(() => {
    return store.items
      .map((item) => ({
        item,
        custody: custodyMap.get(item.id),
      }))
      .sort(
        (a, b) =>
          new Date(b.item.updated_at).getTime() -
          new Date(a.item.updated_at).getTime()
      );
  }, [store.items, custodyMap]);

  const createReport = useCallback((input: CreateReportInput) => {
    const res = campusRepository.createReport(input);
    setStore(campusRepository.getState());
    return res;
  }, []);

  const submitVerification = useCallback(
    (itemId: string, claimantRegNo: string, answer: string) => {
      const res = campusRepository.submitVerificationAttempt(
        itemId,
        claimantRegNo,
        answer
      );
      setStore(campusRepository.getState());
      return res;
    },
    []
  );

  const searchIdByRegNo = useCallback((regNo: string) => {
    return campusRepository.searchIdCardByRegistration(regNo);
  }, []);

  const getClaimForItem = useCallback(
    (itemId: string) => {
      const matches = store.claims.filter((c) => c.item_id === itemId);
      return matches.length > 0 ? matches[matches.length - 1] : null;
    },
    [store.claims]
  );

  const guardConfirmDeposit = useCallback((itemId: string) => {
    const ok = campusRepository.guardConfirmDeposit(itemId);
    setStore(campusRepository.getState());
    return ok;
  }, []);

  const guardUpdateStatus = useCallback(
    (itemId: string, status: ItemStatus) => {
      const ok = campusRepository.guardUpdateStatus(itemId, status);
      setStore(campusRepository.getState());
      return ok;
    },
    []
  );

  const guardVerifyPinAndHandover = useCallback(
    (itemId: string, enteredPin: string) => {
      const res = campusRepository.guardVerifyPinAndHandover(
        itemId,
        enteredPin
      );
      setStore(campusRepository.getState());
      return res;
    },
    []
  );

  const resetDemoData = useCallback(() => {
    const next = campusRepository.resetDemoData();
    setStore(next);
  }, []);

  const value: CampusContextValue = {
    ready,
    publicItems,
    myReportIds: store.myReportIds,
    myReportItems,
    claims: store.claims,
    guardItems,
    selectedMapLocation,
    setSelectedMapLocation,
    refresh,
    resetDemoData,
    createReport,
    submitVerification,
    searchIdByRegNo,
    getClaimForItem,
    guardConfirmDeposit,
    guardUpdateStatus,
    guardVerifyPinAndHandover,
  };

  return (
    <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error("useCampus must be used inside CampusProvider");
  }
  return ctx;
}
