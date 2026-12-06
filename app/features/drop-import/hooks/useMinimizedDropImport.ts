import { useCallback } from "react";

import { useLocalStorage } from "@hooks/ui/useLocalStorage";
import { useAuthContext } from "@modules/providers/AuthProvider";

import { MINIMIZED_BATCH_STORAGE_KEY } from "../constants";
import { isStoredBatchId, minimizedBatchOf, minimizedBatchValue } from "../helpers";

export function useMinimizedDropImport(): [string | null, (batchId: string | null) => void] {
  const userId = useAuthContext().currentUser?.id ?? null;
  const [raw, setRaw] = useLocalStorage(MINIMIZED_BATCH_STORAGE_KEY, "", isStoredBatchId);
  const set = useCallback(
    (batchId: string | null) => setRaw(batchId === null || userId === null ? "" : minimizedBatchValue(userId, batchId)),
    [setRaw, userId]
  );
  return [minimizedBatchOf(raw, userId), set];
}
