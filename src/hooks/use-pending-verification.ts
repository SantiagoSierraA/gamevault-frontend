"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  parsePendingVerification,
  PENDING_VERIFICATION_EVENT,
  readPendingVerificationRaw,
  type PendingVerification,
} from "@/lib/pending-verification";

function subscribe(onChange: () => void): () => void {
  window.addEventListener(PENDING_VERIFICATION_EVENT, onChange);
  return () => window.removeEventListener(PENDING_VERIFICATION_EVENT, onChange);
}

/** Último envío de código registrado en esta pestaña (null en el servidor o si no hay). */
export function usePendingVerification(): PendingVerification | null {
  const raw = useSyncExternalStore(subscribe, readPendingVerificationRaw, () => null);
  return useMemo(() => parsePendingVerification(raw), [raw]);
}
